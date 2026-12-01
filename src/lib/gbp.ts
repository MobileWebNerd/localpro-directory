import raw from '../data/gbp-categories.json';
import { CATEGORIES, GROUP_EXCLUDE } from '../site.config';

type Group = (typeof CATEGORIES)[number];
/** [gcid, display name, industry] */
const list = (raw as unknown as { categories: [string, string, string][] }).categories;
const byId = new Map(list.map((c) => [c[0], c]));
const byName = new Map(list.map((c) => [c[1].toLowerCase(), c]));
const exclude = new RegExp(GROUP_EXCLUDE, 'i');
const cache = new Map<string, Group | undefined>();

export const gbpCategories = list;

/** Accepts a gcid ("plumber", "gcid:plumber") or a display name ("Plumber"). */
export function resolveGbp(input?: string) {
  if (!input) return undefined;
  const k = input.trim().replace(/^gcid:/, '');
  return byId.get(k) ?? byName.get(k.toLowerCase());
}
export const gbpName = (input?: string) => resolveGbp(input)?.[1] ?? input ?? '';

/** Which of the city/category groups a GBP category belongs to. */
export function groupForGbp(input?: string): Group | undefined {
  const c = resolveGbp(input);
  if (!c) return undefined;
  if (cache.has(c[0])) return cache.get(c[0]);
  let g: Group | undefined = CATEGORIES.find((x) => x.gcid === c[0]);
  if (!g && !exclude.test(c[1])) g = CATEGORIES.find((x) => new RegExp(x.match, 'i').test(c[1]));
  cache.set(c[0], g);
  return g;
}
