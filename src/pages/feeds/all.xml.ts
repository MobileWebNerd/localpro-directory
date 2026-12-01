import rss from '@astrojs/rss';
import { SITE } from '../../site.config';
import { getListings, getPosts, postUrl } from '../../lib/listings';

export async function GET() {
  const listings = await getListings();
  const posts = (await getPosts()).filter((p) => listings.some((l) => l.id === p.data.listing)).slice(0, 50);
  return rss({
    title: `${SITE.name} Business Updates`,
    description: SITE.tagline,
    site: SITE.url,
    items: posts.map((p) => {
      const l = listings.find((x) => x.id === p.data.listing)!;
      return {
        title: `${l.data.name}: ${p.data.title}`,
        link: postUrl(p),
        pubDate: p.data.date,
        description: (p.body ?? '').slice(0, 400),
        categories: [l.cityObj.name, l.cityObj.state.name, l.gbpLabel],
      };
    }),
  });
}
