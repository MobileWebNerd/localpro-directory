import rss from '@astrojs/rss';
import { SITE } from '../../site.config';
import { getListings, getPosts, postUrl, listingUrl, type Listing } from '../../lib/listings';

export async function getStaticPaths() {
  return (await getListings()).map((listing) => ({ params: { id: listing.id }, props: { listing } }));
}

export async function GET({ props }: { props: { listing: Listing } }) {
  const l = props.listing;
  const posts = await getPosts(l.id);
  return rss({
    title: `${l.data.name} Updates`,
    description: l.data.tagline ?? l.data.description.slice(0, 200),
    site: SITE.url,
    items: posts.map((p) => ({
      title: p.data.title,
      link: postUrl(p),
      pubDate: p.data.date,
      description: (p.body ?? '').slice(0, 600),
      enclosure: p.data.image && p.data.image.match(/\.(jpe?g|png|webp)$/i)
        ? { url: new URL(p.data.image, SITE.url).href, length: 0, type: `image/${p.data.image.split('.').pop()!.replace('jpg', 'jpeg')}` }
        : undefined,
    })),
    customData: `<link>${SITE.url}${listingUrl(l.id)}</link>`,
  });
}
