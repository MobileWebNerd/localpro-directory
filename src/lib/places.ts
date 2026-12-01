/**
 * Unclaimed "showcase" businesses (public data: OpenStreetMap imports + hand-researched).
 * Stored per state in src/data/places/<STATE>.json as { "<city-slug>": Place[] }.
 * They show on city and category pages with a Claim button but get no profile page
 * (profile pages are a perk of claiming, and this keeps the site under Cloudflare's file limit).
 */
import { getCity, type City } from './locations';
import { groupForGbp, gbpName } from './gbp';

export interface Place {
  id: string;
  name: string;
  gbp: string; // GBP category id, e.g. "plumber"
  phone?: string;
  website?: string;
  street?: string;
  city?: string;
  zip?: string;
  lat?: number;
  lon?: number;
  blurb?: string;
  source: 'osm' | 'research';
  checked: string;
}
export interface PlaceView extends Place {
  cityObj: City;
  group?: string;
  gbpLabel: string;
}

const files = import.meta.glob('../data/places/*.json', { eager: true, import: 'default' }) as Record<string, Record<string, Place[]>>;
let all: PlaceView[] | null = null;

export function getPlaces(): PlaceView[] {
  if (all) return all;
  all = [];
  for (const [path, byCity] of Object.entries(files)) {
    const abbr = path.split('/').pop()!.replace('.json', '');
    for (const [citySlug, places] of Object.entries(byCity)) {
      const cityObj = getCity(abbr, citySlug);
      if (!cityObj) continue;
      for (const p of places) all.push({ ...p, cityObj, group: groupForGbp(p.gbp)?.slug, gbpLabel: gbpName(p.gbp) });
    }
  }
  return all;
}

export const placesForCity = (c: City, group?: string) =>
  getPlaces().filter((p) => p.cityObj === c && (!group || p.group === group));

export const osmUrl = (p: Place) => (p.source === 'osm' && p.id.includes('/') ? `https://www.openstreetmap.org/${p.id}` : undefined);
