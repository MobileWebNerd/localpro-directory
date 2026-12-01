#!/usr/bin/env node
/**
 * Add one or more cities. Each new city instantly gets a city hub + one page per category on next build.
 *
 *   npm run add-city -- FL "Stuart" "Vero Beach" "Jupiter"
 *   npm run add-city -- "Florida" "Palm Bay"
 *   npm run add-city -- --csv new-cities.csv          (CSV rows: state,city)
 *   npm run add-city -- DC "Washington" --state-name "District of Columbia"   (creates a new state/region)
 *   npm run add-city -- FL "Stuart" --intro "Custom intro paragraph for this city hub."
 */
import { readFileSync } from 'node:fs';
import { loadLocations, saveLocations, loadIntros, saveIntros, findState, findCity, parseArgs, slugify } from './_shared.mjs';

const { flags, rest } = parseArgs(process.argv.slice(2));
const locs = loadLocations();
const intros = loadIntros();
const jobs = [];

if (flags.csv) {
  for (const line of readFileSync(flags.csv, 'utf8').split(/\r?\n/)) {
    const [st, ...c] = line.split(',');
    if (!st || !c.length || /^state$/i.test(st.trim())) continue;
    jobs.push([st.trim(), c.join(',').trim().replace(/^"|"$/g, '')]);
  }
} else {
  const [st, ...cities] = rest;
  if (!st || !cities.length) {
    console.log('Usage: npm run add-city -- <STATE> "City Name" ["Another City" ...]');
    process.exit(1);
  }
  cities.forEach((c) => jobs.push([st, c]));
}

let added = 0;
for (const [stKey, city] of jobs) {
  let state = findState(locs, stKey);
  if (!state) {
    if (!flags['state-name']) {
      console.error(`✗ State "${stKey}" not found. Use --state-name "Full Name" to create it.`);
      continue;
    }
    state = { name: flags['state-name'], abbr: stKey.toUpperCase(), cities: [] };
    locs.push(state);
    locs.sort((a, b) => a.name.localeCompare(b.name));
    console.log(`+ Created state ${state.name} (${state.abbr})`);
  }
  if (findCity(state, city)) {
    console.log(`• ${city}, ${state.abbr} already exists, skipped`);
    continue;
  }
  state.cities.push(city);
  if (flags.intro) intros[`${state.abbr}:${city}`] = flags.intro;
  added++;
  console.log(`✓ Added ${city}, ${state.abbr}  →  /${slugify(state.name)}/${slugify(city)}/`);
}
saveLocations(locs);
if (flags.intro) saveIntros(intros);
const total = locs.reduce((n, s) => n + s.cities.length, 0);
console.log(`\n${added} city(s) added. Directory now has ${locs.length} states and ${total} cities. Run "npm run build" to publish.`);
