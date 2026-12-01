#!/usr/bin/env node
/**
 * Post an update for a listing. It appears on the listing page, the city hub, /updates/, RSS feeds,
 * and gets pushed to social through "npm run autopost".
 *   npm run add-post
 *   npm run add-post -- --listing acme-roofing-port-st-lucie --title "Free roof inspections" --body "Text..." --link https://... --image /uploads/roof.jpg
 *   npm run add-post -- --listing acme-roofing-port-st-lucie --title "Spring promo" --body "..." --date 2027-03-01   (schedule)
 */
import { writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { listingIds, slugify, parseArgs, prompter, POSTS_DIR } from './_shared.mjs';

const { flags } = parseArgs(process.argv.slice(2));
const interactive = !flags.title;
const p = prompter();
const ids = listingIds();
const get = async (k, q, d = '') => (flags[k] !== undefined ? String(flags[k]) : interactive ? p.ask(q, d) : d);

let listing = await get('listing', 'Listing id (file name, partial match ok)');
if (!ids.includes(listing)) {
  const m = ids.filter((i) => i.includes(slugify(listing)));
  if (m.length === 1) listing = m[0];
  else { console.error(m.length ? `Multiple matches:\n  ${m.join('\n  ')}` : `No listing matches "${listing}"`); process.exit(1); }
}
const title = await get('title', 'Update title');
const body = await get('body', 'Update text (markdown ok)');
const link = await get('link', 'Link (optional)');
const cta = link ? await get('cta', 'Button text', 'Learn more') : '';
if (!title || !body) { console.error('Title and text are required.'); process.exit(1); }
const image = await get('image', 'Image path or URL (optional)');
const date = await get('date', 'Publish date (YYYY-MM-DD)', new Date().toISOString().slice(0, 10));
p.close();

let file = `${listing}-${date}-${slugify(title).slice(0, 50)}`;
let n = 2;
while (existsSync(join(POSTS_DIR, `${file}.md`))) file = `${file}-${n++}`;
const fm = [
  '---',
  `listing: ${listing}`,
  `title: ${JSON.stringify(title)}`,
  `date: ${date}`,
  link && `link: ${link}`,
  cta && `cta: ${JSON.stringify(cta)}`,
  image && `image: ${image}`,
  '---',
].filter(Boolean).join('\n');
writeFileSync(join(POSTS_DIR, `${file}.md`), `${fm}\n${body}\n`);
console.log(`\n✓ Update saved: src/content/posts/${file}.md\n  Live after next build at /listing/${listing}/updates/${file.slice(listing.length + 1)}/\n  Push to social: npm run autopost`);
