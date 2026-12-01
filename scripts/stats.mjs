#!/usr/bin/env node
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, LISTINGS_DIR, loadLocations } from './_shared.mjs';

const locs = loadLocations();
const cities = locs.reduce((n, s) => n + s.cities.length, 0);
const cats = (readFileSync(join(ROOT, 'src/site.config.ts'), 'utf8').match(/^\s*\{ slug: '/gm) ?? []).length;
const listings = readdirSync(LISTINGS_DIR).filter((f) => f.endsWith('.json'));
const tiers = {};
for (const f of listings) { const t = JSON.parse(readFileSync(join(LISTINGS_DIR, f), 'utf8')).tier ?? 'standard'; tiers[t] = (tiers[t] ?? 0) + 1; }
const pdir = join(ROOT, 'src/data/places');
let places = 0, osm = 0, citiesWith = 0;
for (const f of readdirSync(pdir).filter((f) => f.endsWith('.json'))) {
  for (const list of Object.values(JSON.parse(readFileSync(join(pdir, f), 'utf8')))) {
    places += list.length; osm += list.filter((p) => p.source === 'osm').length; if (list.length) citiesWith++;
  }
}
console.log(`States:            ${locs.length}
City hubs:         ${cities}
Category groups:   ${cats}
Location pages:    ${locs.length + cities + cities * cats}  (states + city hubs + city x category)
Claimed listings:  ${listings.length}  ${JSON.stringify(tiers)}
Unclaimed places:  ${places}  (${osm} from OpenStreetMap, ${places - osm} hand-researched) in ${citiesWith}/${cities} cities`);
