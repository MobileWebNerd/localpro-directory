#!/usr/bin/env node
/**
 * Add a client listing. Interactive by default:
 *   npm run add-listing
 * Or one-liner (any field can be passed as a flag):
 *   npm run add-listing -- --name "Acme Roofing" --state FL --city "Port St. Lucie" --category Plumber --tier featured \
 *     --phone "(772) 555-0100"  (add --unclaimed for a showcase listing the business has not claimed yet)
 *     --website https://acmeroofing.com --facebook https://facebook.com/acme --instagram https://instagram.com/acme
 */
import { writeFileSync, existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { loadLocations, saveLocations, findState, findCity, cityName, slugify, parseArgs, prompter, LISTINGS_DIR, ROOT } from './_shared.mjs';

const GBP = JSON.parse(readFileSync(join(ROOT, 'src/data/gbp-categories.json'), 'utf8')).categories;
function pickGbp(q) {
  const k = String(q).trim().toLowerCase();
  return GBP.find((c) => c[0] === k || c[1].toLowerCase() === k)
    ?? GBP.find((c) => c[1].toLowerCase().startsWith(k)) ?? GBP.find((c) => c[1].toLowerCase().includes(k));
}
const SOCIALS = ['facebook', 'instagram', 'x', 'linkedin', 'youtube', 'tiktok', 'pinterest', 'gbp', 'yelp', 'bbb'];
const { flags } = parseArgs(process.argv.slice(2));
const interactive = !flags.name;
const p = prompter();
const get = async (key, q, def = '') => (flags[key] !== undefined ? String(flags[key]) : interactive ? p.ask(q, def) : def);

const locs = loadLocations();
const name = await get('name', 'Business name');
if (!name) { console.error('Business name is required.'); process.exit(1); }

let state;
while (!state) {
  const st = await get('state', 'State (abbr or name)');
  state = findState(locs, st);
  if (!state) { console.error(`✗ Unknown state "${st}"`); if (!interactive) process.exit(1); }
}
const cityIn = await get('city', 'City');
let city = findCity(state, cityIn);
if (!city) {
  const yes = flags['add-city'] || (interactive && /^y/i.test(await p.ask(`"${cityIn}" is not in ${state.abbr}. Add it as a new city hub? (y/n)`, 'y')));
  if (!yes) { console.error('✗ City not found. Run: npm run add-city -- ' + state.abbr + ` "${cityIn}"`); process.exit(1); }
  state.cities.push(cityIn);
  saveLocations(locs);
  city = cityIn;
  console.log(`+ Added city hub ${cityIn}, ${state.abbr}`);
}
const gbpIn = await get('category', 'Google Business Profile category (e.g. Plumber, Dentist, Hair salon)', 'Plumber');
const gbpHit = pickGbp(gbpIn);
if (!gbpHit) { console.error(`No GBP category matches "${gbpIn}"`); process.exit(1); }
const gbpCategory = gbpHit[0];
console.log(`  category: ${gbpHit[1]} (${gbpHit[0]})`);
const tier = await get('tier', 'Tier (standard | featured | exclusive)', 'standard');
const tagline = await get('tagline', 'Tagline (one line)');
const description = await get('description', 'Description');
const phone = await get('phone', 'Phone');
const email = await get('email', 'Email');
const website = await get('website', 'Website URL');
const street = await get('street', 'Street address (optional)');
const zip = await get('zip', 'ZIP (optional)');
const tags = (await get('tags', 'Tags, comma separated (e.g. Roofers, Gutters)')).split(',').map((s) => s.trim()).filter(Boolean);
const services = (await get('services', 'Services, comma separated')).split(',').map((s) => s.trim()).filter(Boolean);
const serviceAreas = (await get('areas', 'Other cities served in same state, comma separated (optional)')).split(',').map((s) => s.trim()).filter(Boolean);
const social = {};
for (const s of SOCIALS) {
  const v = await get(s, `${s === 'gbp' ? 'Google Business Profile' : s} URL (optional)`);
  if (v) social[s] = v;
}
p.close();

const cName = cityName(city);
let id = flags.id || slugify(`${name}-${cName}`);
let n = 2;
while (existsSync(join(LISTINGS_DIR, `${id}.json`))) id = `${slugify(`${name}-${cName}`)}-${n++}`;

const data = {
  name, state: state.abbr, city: cName, serviceAreas, gbpCategory, tags, tier, active: true,
  claimed: !flags.unclaimed, verified: flags.unclaimed ? new Date().toISOString().slice(0, 10) : undefined,
  tagline: tagline || undefined, description: description || `${name} serves customers in ${cName}, ${state.abbr}.`,
  phone: phone || undefined, email: email || undefined, website: website || undefined,
  address: { street: street || undefined, city: cName, state: state.abbr, zip: zip || undefined },
  hours: [], services, social, joined: new Date().toISOString().slice(0, 10),
};
writeFileSync(join(LISTINGS_DIR, `${id}.json`), JSON.stringify(data, null, 2) + '\n');
console.log(`\n✓ Listing created: src/content/listings/${id}.json\n  URL: /listing/${id}/\n  Feed: /feeds/${id}.xml\n  Post an update: npm run add-post -- --listing ${id}`);
