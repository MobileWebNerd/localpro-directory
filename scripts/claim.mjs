#!/usr/bin/env node
/**
 * Turn an unclaimed place (shown with a "Claim This Listing" button) into a real listing with its own profile page.
 * The claim form emails you the place id (field "claim_listing").
 *
 *   npm run claim -- --list --state TX --city Austin              list places (ids) in a city
 *   npm run claim -- osm/node/123456 --tier featured --email owner@biz.com
 *   npm run claim -- research/abacus-plumbing-houston --tier standard
 *   npm run claim -- --remove osm/node/123456                     delete a place (closed business, owner request)
 */
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, LISTINGS_DIR, parseArgs, slugify, loadLocations, cityName } from './_shared.mjs';

const { flags, rest } = parseArgs(process.argv.slice(2));
const DIR = join(ROOT, 'src/data/places');
const files = readdirSync(DIR).filter((f) => f.endsWith('.json'));
const load = (f) => JSON.parse(readFileSync(join(DIR, f), 'utf8'));
const save = (f, d) => writeFileSync(join(DIR, f), JSON.stringify(d, null, 1) + '\n');

function find(id) {
  for (const f of files) {
    const d = load(f);
    for (const [city, list] of Object.entries(d)) {
      const i = list.findIndex((p) => p.id === id);
      if (i >= 0) return { f, d, city, i, p: list[i], state: f.replace('.json', '') };
    }
  }
}

if (flags.list) {
  let n = 0;
  for (const f of files) {
    const st = f.replace('.json', '');
    if (flags.state && st.toLowerCase() !== String(flags.state).toLowerCase()) continue;
    for (const [city, list] of Object.entries(load(f))) {
      if (flags.city && city !== slugify(String(flags.city))) continue;
      for (const p of list) { console.log(`${p.id.padEnd(48)} ${p.name}  (${city}, ${st} · ${p.gbp})`); n++; }
    }
  }
  console.log(`\n${n} unclaimed place(s).`);
} else if (flags.remove) {
  const hit = find(String(flags.remove));
  if (!hit) { console.error(`No place "${flags.remove}"`); process.exit(1); }
  hit.d[hit.city].splice(hit.i, 1); save(hit.f, hit.d);
  console.log(`Removed ${hit.p.name}. Run npm run build.`);
} else if (rest[0]) {
  const hit = find(rest[0]);
  if (!hit) { console.error(`No place "${rest[0]}". Use --list to see ids.`); process.exit(1); }
  const { p } = hit;
  const st = loadLocations().find((s) => s.abbr === hit.state);
  const hub = st?.cities.map(cityName).find((n) => slugify(n) === hit.city) ?? p.city ?? hit.city;
  const id = `${slugify(p.name)}-${hit.city}`;
  const out = join(LISTINGS_DIR, `${id}.json`);
  if (existsSync(out)) { console.error(`Listing ${id} already exists.`); process.exit(1); }
  const listing = JSON.parse(JSON.stringify({
    name: p.name, state: hit.state, city: hub, serviceAreas: [], gbpCategory: p.gbp, tags: [],
    tier: flags.tier ?? 'standard', active: true, claimed: true,
    description: p.blurb ?? `${p.name} serves ${hub}, ${hit.state} and the surrounding area.`,
    phone: p.phone, email: flags.email, website: p.website,
    address: { street: p.street, city: p.city ?? hub, state: hit.state, zip: p.zip },
    services: [], social: {}, joined: new Date().toISOString().slice(0, 10),
  }));
  writeFileSync(out, JSON.stringify(listing, null, 2) + '\n');
  hit.d[hit.city].splice(hit.i, 1); save(hit.f, hit.d);
  console.log(`✓ ${p.name} claimed as ${listing.tier}: src/content/listings/${id}.json\n  Add their social links (sameAs), hours and services in that file, then npm run build.`);
} else {
  console.log('Usage: npm run claim -- <place-id> [--tier standard|featured|exclusive] [--email x] | --list [--state TX --city Austin] | --remove <place-id>');
}
