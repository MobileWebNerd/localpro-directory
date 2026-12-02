#!/usr/bin/env node
/**
 * Import real local businesses from OpenStreetMap (Overpass API) as unclaimed "places".
 * Fills every city with up to N businesses per category group, so every city/category page
 * shows real businesses with a Claim button.
 *
 *   npm run import-osm                          all 500 cities, 3 per category (resumes where it left off)
 *   npm run import-osm -- --state FL            one state
 *   npm run import-osm -- --state FL --city "Port St. Lucie"
 *   npm run import-osm -- --per 5 --force       5 per category, re-import cities already done
 *
 * Writes src/data/places/<STATE>.json. Hand-researched places (source "research") are kept.
 * Data © OpenStreetMap contributors, ODbL 1.0 (https://www.openstreetmap.org/copyright).
 * The footer already carries the attribution; keep it.
 * Takes roughly 1 to 2 hours for all 500 cities because it waits between requests to be polite.
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, loadLocations, parseArgs, slugify, cityName, findState, findCity } from './_shared.mjs';

const { flags } = parseArgs(process.argv.slice(2));
const PER = Number(flags.per ?? 3);
const DELAY = Number(flags.delay ?? 4000);
const ENDPOINTS = flags.endpoint || process.env.OVERPASS_URL ? [String(flags.endpoint ?? process.env.OVERPASS_URL)]
  : ['https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter', 'https://overpass.kumi.systems/api/interpreter'];
const PLACES_DIR = join(ROOT, 'src/data/places');
const TODAY = new Date().toISOString().slice(0, 10);

// Pull slug, default GBP id and OSM filters out of site.config.ts (no TS build step needed).
const cfg = readFileSync(join(ROOT, 'src/site.config.ts'), 'utf8');
const GROUPS = [...cfg.matchAll(/slug:\s*'([^']+)'[\s\S]*?gcid:\s*'([^']+)'[\s\S]*?osm:\s*\[([^\]]*)\]/g)].map((m) => ({
  slug: m[1], gcid: m[2], osm: [...m[3].matchAll(/'([^']+)'/g)].map((x) => x[1]),
}));
if (!GROUPS.length) { console.error('Could not read CATEGORIES from src/site.config.ts'); process.exit(1); }

// More specific GBP categories for particular OSM tags (falls back to the group default).
const TAG_GBP = {
  'craft=carpenter': 'carpenter', 'craft=painter': 'painter', 'craft=floorer': 'flooring_contractor',
  'craft=gardener': 'gardener', 'craft=landscaper': 'landscaper', 'craft=window_cleaner': 'window_cleaning_service',
  'shop=tyres': 'tire_shop', 'amenity=clinic': 'medical_clinic', 'healthcare=clinic': 'medical_clinic',
  'healthcare=physiotherapist': 'physiotherapist', 'shop=pet_grooming': 'pet_groomer', 'office=notary': 'notary_public',
  'office=tax_advisor': 'tax_preparation_service', 'office=property_management': 'property_management_company',
  'shop=hairdresser': 'hair_salon', 'shop=beauty': 'beauty_salon', 'shop=massage': 'massage_therapist',
  'sport=yoga': 'yoga_studio', 'leisure=fitness_centre': 'gym', 'amenity=restaurant': 'restaurant',
};

const sel = (t) => { const [k, v] = t.split('='); return `["${k}"="${v}"]`; };
const esc = (s) => s.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
const variants = (n) => {
  const v = new Set([n]);
  if (/\bSt\.? /.test(n)) v.add(n.replace(/\bSt\.? /, 'Saint '));
  if (/\bSaint /.test(n)) v.add(n.replace(/\bSaint /, 'St. '));
  if (n === 'New York City') { v.add('City of New York'); v.add('New York'); }
  if (/^Washington$/.test(n)) v.add('Washington, D.C.');
  return [...v];
};

function query(state, name, mode) {
  const iso = `US-${state.abbr}`;
  const names = variants(name).map(esc);
  const scope = mode === 'area'
    ? `(${names.map((n) => `area["name"="${n}"]["boundary"="administrative"](area.st);area["name"="${n}"]["place"](area.st);`).join('')})->.c;`
    : `(${names.map((n) => `node["place"~"^(city|town|village)$"]["name"="${n}"](area.st);`).join('')})->.p;`;
  const where = mode === 'area' ? '(area.c)' : '(around.p:12000)';
  const blocks = GROUPS.map((g, i) =>
    `(${g.osm.map((t) => `nwr${sel(t)}["name"]${where};`).join('')})->.g${i};.g${i} out center tags ${PER * 8};`).join('\n');
  return `[out:json][timeout:120];\narea["ISO3166-2"="${iso}"]["admin_level"="4"]->.st;\n${scope}\n${blocks}`;
}

async function run(q, tries = 6) {
  for (let i = 1; i <= tries; i++) {
    const ENDPOINT = ENDPOINTS[(i - 1) % ENDPOINTS.length];
    try {
      const r = await fetch(ENDPOINT, { method: 'POST', body: new URLSearchParams({ data: q }),
        headers: { 'User-Agent': 'LocalPro-Directory-Importer/1.0' } });
      if (r.status === 429 || r.status >= 500) throw new Error(`HTTP ${r.status}`);
      if (!r.ok) throw new Error(`HTTP ${r.status}: ${(await r.text()).slice(0, 200)}`);
      return (await r.json()).elements ?? [];
    } catch (e) {
      if (i === tries) throw e;
      const wait = DELAY * i * 3;
      console.log(`   retry ${i} in ${wait / 1000}s (${e.message} from ${new URL(ENDPOINT).host})`);
      await new Promise((res) => setTimeout(res, wait));
    }
  }
}

const fmtPhone = (p) => {
  if (!p) return undefined;
  const d = String(p).split(/[;,]/)[0].replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '');
  return d.length === 10 ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : String(p).split(';')[0].trim();
};
const fmtWeb = (w) => {
  if (!w) return undefined;
  w = String(w).split(';')[0].trim();
  return /^https?:\/\//i.test(w) ? w : `https://${w}`;
};
const score = (t) => (t.phone || t['contact:phone'] ? 3 : 0) + (t.website || t['contact:website'] ? 3 : 0)
  + (t['addr:street'] ? 2 : 0) + (t.opening_hours ? 1 : 0) - (t.brand || t['brand:wikidata'] ? 4 : 0);

function toPlaces(elements, city) {
  const out = []; const seen = new Set();
  for (const g of GROUPS) {
    const hits = elements.filter((e) => e.tags?.name && g.osm.some((t) => { const [k, v] = t.split('='); return e.tags[k] === v; }));
    hits.sort((a, b) => score(b.tags) - score(a.tags));
    let n = 0;
    for (const e of hits) {
      if (n >= PER) break;
      const t = e.tags; const key = t.name.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key); n++;
      const tag = g.osm.find((x) => { const [k, v] = x.split('='); return t[k] === v; });
      const street = [t['addr:housenumber'], t['addr:street']].filter(Boolean).join(' ') || undefined;
      out.push({
        id: `osm/${e.type}/${e.id}`, name: t.name, gbp: TAG_GBP[tag] ?? g.gcid,
        phone: fmtPhone(t.phone ?? t['contact:phone']), website: fmtWeb(t.website ?? t['contact:website']),
        street, city: t['addr:city'] ?? cityName(city), zip: t['addr:postcode'],
        lat: e.lat ?? e.center?.lat, lon: e.lon ?? e.center?.lon, source: 'osm', checked: TODAY,
      });
    }
  }
  return out;
}

const states = loadLocations();
let targets = states;
if (flags.state) {
  const s = findState(states, String(flags.state));
  if (!s) { console.error(`Unknown state ${flags.state}`); process.exit(1); }
  targets = [s];
}
if (!existsSync(PLACES_DIR)) mkdirSync(PLACES_DIR, { recursive: true });

let done = 0, skipped = 0, total = 0, failed = [];
for (const state of targets) {
  const file = join(PLACES_DIR, `${state.abbr}.json`);
  const data = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {};
  let cities = state.cities;
  if (flags.city) { const c = findCity(state, String(flags.city)); if (!c) { console.error(`Unknown city ${flags.city}`); process.exit(1); } cities = [c]; }
  for (const c of cities) {
    const name = cityName(c); const slug = (typeof c === 'object' && c.slug) || slugify(name);
    const existing = data[slug] ?? [];
    if (!flags.force && existing.some((p) => p.source === 'osm')) { skipped++; continue; }
    process.stdout.write(`${state.abbr} · ${name} ... `);
    try {
      let els = await run(query(state, name, 'area'));
      if (!els.length) { await new Promise((r) => setTimeout(r, DELAY)); els = await run(query(state, name, 'around')); }
      const fresh = toPlaces(els, c);
      const keep = existing.filter((p) => p.source !== 'osm');
      const names = new Set(keep.map((p) => p.name.toLowerCase()));
      data[slug] = [...keep, ...fresh.filter((p) => !names.has(p.name.toLowerCase()))];
      writeFileSync(file, JSON.stringify(data, null, 1) + '\n'); // save after every city so you can stop and resume
      const groups = new Set(fresh.map((p) => p.gbp)).size;
      console.log(`${fresh.length} businesses`);
      total += fresh.length; done++;
    } catch (e) {
      console.log(`FAILED (${e.message})`); failed.push(`${state.abbr} ${name}`);
    }
    await new Promise((r) => setTimeout(r, DELAY));
  }
}
console.log(`\nDone. ${done} cities imported (${total} businesses), ${skipped} skipped (already imported, use --force to redo).`);
if (failed.length) console.log(`Failed: ${failed.join(', ')}\nRun the same command again to retry just those.`);
console.log('Next: npm run build   (data © OpenStreetMap contributors, ODbL)');
