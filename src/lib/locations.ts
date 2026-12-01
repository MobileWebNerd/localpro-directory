import raw from '../data/locations.json';
import intros from '../data/city-intros.json';
import { CATEGORIES } from '../site.config';

export type CityInput = string | { name: string; slug?: string; intro?: string };
export interface City {
  name: string;
  slug: string;
  intro?: string;
  state: State;
}
export interface State {
  name: string;
  abbr: string;
  slug: string;
  cities: City[];
}

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/['’.]/g, '')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const introMap = intros as Record<string, string>;
const states: State[] = (raw.states as { name: string; abbr: string; cities: CityInput[] }[]).map((s) => {
  const state: State = { name: s.name, abbr: s.abbr.toUpperCase(), slug: slugify(s.name), cities: [] };
  state.cities = s.cities.map((c) => {
    const obj = typeof c === 'string' ? { name: c } : c;
    return { name: obj.name, slug: obj.slug ?? slugify(obj.name), intro: obj.intro ?? introMap[`${state.abbr}:${obj.name}`], state };
  });
  return state;
});

export const getStates = () => states;
export const getAllCities = () => states.flatMap((s) => s.cities);
export const getState = (key: string) =>
  states.find((s) => s.slug === key || s.abbr === key.toUpperCase() || s.name.toLowerCase() === key.toLowerCase());
export const getCity = (stateKey: string, cityKey: string) =>
  getState(stateKey)?.cities.find((c) => c.slug === cityKey || c.name.toLowerCase() === cityKey.toLowerCase());

export const getCategory = (slug: string) => CATEGORIES.find((c) => c.slug === slug);

export const stateUrl = (s: State) => `/${s.slug}/`;
export const cityUrl = (c: City) => `/${c.state.slug}/${c.slug}/`;
export const categoryUrl = (c: City, cat: string) => `/${c.state.slug}/${c.slug}/${cat}/`;

/** Deterministic pick so each city gets stable but varied copy. */
export function pick<T>(arr: readonly T[], seed: string, offset = 0): T {
  let h = 0;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return arr[(h + offset) % arr.length];
}

/** Other cities in the same state, for internal linking. */
export const nearbyCities = (c: City, n = 9) => c.state.cities.filter((x) => x.slug !== c.slug).slice(0, n);
