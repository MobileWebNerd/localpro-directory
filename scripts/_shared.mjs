import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import readline from 'node:readline/promises';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const LOC_FILE = join(ROOT, 'src/data/locations.json');
export const LISTINGS_DIR = join(ROOT, 'src/content/listings');
export const POSTS_DIR = join(ROOT, 'src/content/posts');

export const slugify = (s) =>
  s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/['’.]/g, '').replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

export const INTRO_FILE = join(ROOT, 'src/data/city-intros.json');
export const loadLocations = () => JSON.parse(readFileSync(LOC_FILE, 'utf8')).states;
export const saveLocations = (states) => writeFileSync(LOC_FILE, JSON.stringify({ states }, null, 2) + '\n');
export const loadIntros = () => (existsSync(INTRO_FILE) ? JSON.parse(readFileSync(INTRO_FILE, 'utf8')) : {});
export const saveIntros = (d) => writeFileSync(INTRO_FILE, JSON.stringify(d, null, 2) + '\n');
export const cityName = (c) => (typeof c === 'string' ? c : c.name);

export function findState(locs, key) {
  const k = key.trim().toLowerCase();
  return locs.find((s) => s.abbr.toLowerCase() === k || s.name.toLowerCase() === k || slugify(s.name) === k);
}
export function findCity(state, key) {
  const k = slugify(key);
  return state.cities.find((c) => slugify(cityName(c)) === k || (typeof c === 'object' && c.slug === k));
}

export function loadEnv() {
  const f = join(ROOT, '.env');
  if (!existsSync(f)) return;
  for (const line of readFileSync(f, 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
  }
}

export function siteUrl() {
  const cfg = readFileSync(join(ROOT, 'src/site.config.ts'), 'utf8');
  return (cfg.match(/url:\s*'([^']+)'/) || [])[1]?.replace(/\/$/, '') ?? '';
}

export const listingIds = () => (existsSync(LISTINGS_DIR) ? readdirSync(LISTINGS_DIR).filter((f) => f.endsWith('.json')).map((f) => f.replace(/\.json$/, '')) : []);

export function prompter() {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const ask = async (q, def = '') => {
    const a = (await rl.question(def ? `${q} [${def}]: ` : `${q}: `)).trim();
    return a || def;
  };
  return { ask, close: () => rl.close() };
}

export function parseArgs(argv) {
  const flags = {}; const rest = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const [k, v] = a.slice(2).split('=');
      if (v !== undefined) flags[k] = v;
      else if (argv[i + 1] !== undefined && !argv[i + 1].startsWith('--')) flags[k] = argv[++i];
      else flags[k] = true;
    } else rest.push(a);
  }
  return { flags, rest };
}
