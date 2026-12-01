#!/usr/bin/env node
/**
 * AUTO-POSTER
 * Sends every new, published update to your webhooks so it lands on social media automatically.
 *
 * Setup (once):
 *   1. Create a webhook in Zapier ("Webhooks by Zapier > Catch Hook"), Make ("Custom webhook"), n8n, Pabbly, etc.
 *   2. Connect that webhook to Facebook Pages, Instagram, LinkedIn, X, Google Business Profile, Buffer...
 *   3. Put the webhook URL in .env as AUTOPOST_WEBHOOKS (comma separate multiple),
 *      and/or add "webhooks": ["https://..."] to an individual listing JSON for that client's own accounts.
 *
 * Usage:
 *   npm run autopost                 send all unsent, published updates
 *   npm run autopost -- --dry-run    preview payloads, send nothing
 *   npm run autopost -- --wait       wait until each update URL is live on the site before sending (use after deploy)
 *   npm run autopost -- --mark-all-sent   mark everything as already sent (use once on a fresh install)
 *
 * Sent update IDs are tracked in .autopost-log.json so nothing posts twice.
 */
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, POSTS_DIR, LISTINGS_DIR, loadEnv, siteUrl, parseArgs, loadLocations, findState } from './_shared.mjs';

loadEnv();
const { flags } = parseArgs(process.argv.slice(2));
const LOG = join(ROOT, '.autopost-log.json');
const log = existsSync(LOG) ? JSON.parse(readFileSync(LOG, 'utf8')) : { sent: {} };
const SITE = siteUrl();
const globalHooks = (process.env.AUTOPOST_WEBHOOKS || '').split(',').map((s) => s.trim()).filter(Boolean);
const tiers = (process.env.AUTOPOST_TIERS || '').split(',').map((s) => s.trim()).filter(Boolean);
const locs = loadLocations();
const slug = (s) => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/['’.]/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

function parsePost(file) {
  const raw = readFileSync(join(POSTS_DIR, file), 'utf8');
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return null;
  const fm = {};
  for (const line of m[1].split(/\r?\n/)) {
    const i = line.indexOf(':');
    if (i < 0) continue;
    let v = line.slice(i + 1).trim();
    if (/^".*"$/.test(v)) { try { v = JSON.parse(v); } catch {} }
    else v = v.replace(/^'|'$/g, '');
    fm[line.slice(0, i).trim()] = v === 'true' ? true : v === 'false' ? false : v;
  }
  return { id: file.replace(/\.md$/, ''), ...fm, body: m[2].trim() };
}

const abs = (u) => (!u ? undefined : /^https?:/.test(u) ? u : `${SITE}${u.startsWith('/') ? '' : '/'}${u}`);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitLive(url, mins = 10) {
  const end = Date.now() + mins * 60e3;
  while (Date.now() < end) {
    try { if ((await fetch(url, { method: 'HEAD' })).ok) return true; } catch {}
    await sleep(20e3);
  }
  return false;
}

const files = readdirSync(POSTS_DIR).filter((f) => f.endsWith('.md'));
const now = Date.now();
const queue = [];
for (const f of files) {
  const p = parsePost(f);
  if (!p || p.draft === true || log.sent[p.id]) continue;
  if (new Date(p.date).valueOf() > now) continue; // scheduled for later
  const lf = join(LISTINGS_DIR, `${p.listing}.json`);
  if (!existsSync(lf)) { console.warn(`! ${p.id}: listing "${p.listing}" not found, skipped`); continue; }
  const l = JSON.parse(readFileSync(lf, 'utf8'));
  if (l.active === false || l.claimed === false) continue;
  if (tiers.length && !tiers.includes(l.tier ?? 'standard')) continue;
  queue.push({ p, l });
}

if (flags['mark-all-sent']) {
  queue.forEach(({ p }) => (log.sent[p.id] = { at: new Date().toISOString(), skipped: true }));
  writeFileSync(LOG, JSON.stringify(log, null, 2));
  console.log(`Marked ${queue.length} update(s) as sent.`);
  process.exit(0);
}
if (!queue.length) { console.log('Nothing new to post.'); process.exit(0); }

let ok = 0;
for (const { p, l } of queue) {
  const state = findState(locs, l.state);
  const short = p.id.startsWith(`${p.listing}-`) ? p.id.slice(p.listing.length + 1) : p.id;
  const url = `${SITE}/listing/${p.listing}/updates/${short}/`;
  const plain = p.body.replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[#*_>`]/g, '').trim();
  const payload = {
    event: 'directory.update.published',
    id: p.id,
    title: p.title,
    text: plain,
    social_text: `${p.title}\n\n${plain}`.slice(0, 2000) + `\n\n${p.link || url}`,
    url,
    link: p.link || url,
    cta: p.cta || 'Learn more',
    image: abs(p.image),
    published: new Date(p.date).toISOString(),
    business: {
      id: p.listing,
      name: l.name,
      tier: l.tier ?? 'standard',
      category: l.category,
      city: l.city,
      state: l.state,
      phone: l.phone,
      website: l.website,
      listing_url: `${SITE}/listing/${p.listing}/`,
      city_hub_url: state ? `${SITE}/${slug(state.name)}/${slug(l.city)}/` : undefined,
      social: l.social ?? {},
    },
  };
  const hooks = [...new Set([...(l.webhooks ?? []), ...globalHooks])];
  if (flags['dry-run']) { console.log(JSON.stringify({ hooks, payload }, null, 2)); continue; }
  if (!hooks.length) { console.warn(`! ${p.id}: no webhooks configured (set AUTOPOST_WEBHOOKS in .env)`); continue; }
  if (flags.wait && !(await waitLive(url))) { console.warn(`! ${p.id}: ${url} not live yet, will retry next run`); continue; }
  const results = await Promise.all(hooks.map(async (h) => {
    try { const r = await fetch(h, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }); return r.ok; }
    catch { return false; }
  }));
  if (results.every(Boolean)) {
    log.sent[p.id] = { at: new Date().toISOString(), hooks: hooks.length };
    ok++;
    console.log(`✓ Posted: ${l.name} · ${p.title}`);
  } else console.warn(`! ${p.id}: ${results.filter((x) => !x).length} webhook(s) failed, will retry next run`);
}
if (!flags['dry-run']) writeFileSync(LOG, JSON.stringify(log, null, 2));
console.log(`\nDone. ${ok}/${queue.length} update(s) sent.`);
