import { getAllCities, cityUrl } from '../lib/locations';
export function GET() {
  const rows = getAllCities().map((c) => ({ n: c.name, s: c.state.name, a: c.state.abbr, u: cityUrl(c) }));
  return new Response(JSON.stringify(rows), { headers: { 'Content-Type': 'application/json' } });
}
