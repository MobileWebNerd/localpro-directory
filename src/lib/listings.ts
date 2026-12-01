import { getCollection, type CollectionEntry } from 'astro:content';
import { getCity, type City } from './locations';
import { SITE } from '../site.config';
import { groupForGbp, gbpName } from './gbp';

export type Listing = CollectionEntry<'listings'> & { cityObj: City; areas: City[]; group?: string; gbpLabel: string };
export type Post = CollectionEntry<'posts'>;

const tierRank = { exclusive: 0, featured: 1, standard: 2 } as const;

let cache: Listing[] | null = null;

export async function getListings(): Promise<Listing[]> {
  if (cache) return cache;
  const all = await getCollection('listings', (e) => e.data.active);
  const out: Listing[] = [];
  for (const e of all) {
    const cityObj = getCity(e.data.state, e.data.city);
    if (!cityObj) {
      console.warn(`[directory] Listing "${e.id}" skipped: city "${e.data.city}, ${e.data.state}" not in locations.json. Run: npm run add-city -- "${e.data.city}" ${e.data.state}`);
      continue;
    }
    const group = e.data.category ?? groupForGbp(e.data.gbpCategory)?.slug;
    const areas = e.data.serviceAreas
      .map((a) => getCity(cityObj.state.slug, a))
      .filter((c): c is City => !!c && c.slug !== cityObj.slug);
    out.push({ ...e, cityObj, areas, group, gbpLabel: gbpName(e.data.gbpCategory) });
  }
  out.sort(
    (a, b) =>
      tierRank[a.data.tier] - tierRank[b.data.tier] ||
      Number(b.data.claimed) - Number(a.data.claimed) ||
      a.data.name.localeCompare(b.data.name),
  );
  cache = out;
  return out;
}

const inCity = (l: Listing, c: City) =>
  (l.cityObj.slug === c.slug && l.cityObj.state.slug === c.state.slug) || l.areas.some((a) => a.slug === c.slug && a.state.slug === c.state.slug);

export async function listingsForCity(c: City, category?: string) {
  const all = (await getListings()).filter((l) => inCity(l, c) && (!category || l.group === category));
  if (category) {
    // City Exclusive: if one exists for this city + category, it is the only one shown
    const excl = all.filter((l) => l.data.tier === 'exclusive');
    if (excl.length) return excl;
  }
  return all;
}

export async function listingsForState(stateSlug: string) {
  return (await getListings()).filter((l) => l.cityObj.state.slug === stateSlug);
}

export async function getPosts(listingId?: string): Promise<Post[]> {
  const now = Date.now();
  const posts = await getCollection('posts', (p) => !p.data.draft && p.data.date.valueOf() <= now && (!listingId || p.data.listing === listingId));
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export const listingUrl = (id: string) => `/listing/${id}/`;
export const claimUrl = (id: string) => `/get-listed/?claim=${id}#apply`;
/** Short slug: drops the listing prefix from the file name */
export const postSlug = (p: Post) => (p.id.startsWith(`${p.data.listing}-`) ? p.id.slice(p.data.listing.length + 1) : p.id);
export const postUrl = (p: Post) => `/listing/${p.data.listing}/updates/${postSlug(p)}/`;

export function sameAs(l: Listing): string[] {
  const s = l.data.social ?? {};
  const links = [s.facebook, s.instagram, s.x, s.linkedin, s.youtube, s.tiktok, s.pinterest, s.yelp, s.gbp, s.bbb, ...(s.other ?? [])];
  return links.filter((x): x is string => !!x);
}

export function businessSchema(l: Listing, posts: Post[] = []) {
  const d = l.data;
  const url = `${SITE.url}${listingUrl(l.id)}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    '@id': `${url}#business`,
    additionalType: l.gbpLabel,
    name: d.name,
    description: d.description,
    url: d.website || url,
    mainEntityOfPage: url,
    telephone: d.phone,
    email: d.email,
    image: d.image ? new URL(d.image, SITE.url).href : undefined,
    logo: d.logo ? new URL(d.logo, SITE.url).href : undefined,
    priceRange: d.priceRange,
    address: {
      '@type': 'PostalAddress',
      streetAddress: d.address?.street,
      addressLocality: d.address?.city ?? l.cityObj.name,
      addressRegion: d.address?.state ?? l.cityObj.state.abbr,
      postalCode: d.address?.zip,
      addressCountry: 'US',
    },
    areaServed: [l.cityObj, ...l.areas].map((c) => ({ '@type': 'City', name: `${c.name}, ${c.state.abbr}` })),
    openingHours: d.hours.length ? d.hours : undefined,
    sameAs: sameAs(l).length ? sameAs(l) : undefined,
    hasOfferCatalog: d.services.length
      ? {
          '@type': 'OfferCatalog',
          name: 'Services',
          itemListElement: d.services.map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s } })),
        }
      : undefined,
    subjectOf: posts.slice(0, 5).map((p) => ({
      '@type': 'BlogPosting',
      headline: p.data.title,
      datePublished: p.data.date.toISOString(),
      url: `${SITE.url}${postUrl(p)}`,
    })),
  };
}
