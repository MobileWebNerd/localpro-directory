#!/usr/bin/env node
/**   npm run remove-city -- FL "Stuart"   */
import { loadLocations, saveLocations, findState, findCity, cityName } from './_shared.mjs';
const [st, ...cities] = process.argv.slice(2);
const locs = loadLocations();
const state = st && findState(locs, st);
if (!state || !cities.length) { console.log('Usage: npm run remove-city -- <STATE> "City Name"'); process.exit(1); }
for (const c of cities) {
  const hit = findCity(state, c);
  if (!hit) { console.log(`• ${c} not found in ${state.abbr}`); continue; }
  state.cities = state.cities.filter((x) => x !== hit);
  console.log(`✓ Removed ${cityName(hit)}, ${state.abbr}. Set up a 301 redirect if the page was indexed.`);
}
saveLocations(locs);
