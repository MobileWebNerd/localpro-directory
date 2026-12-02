# Nationwide Local Business Directory (Astro)

A turnkey, static directory website: **50 states, 500 city hubs, 20 category pages per city, 10,550+ pages** out of the box, ready to sell listings on day one.

- Every city hub and category page is pre-built, SEO-ready and indexable
- **20 category groups per city** (plumbers, HVAC, dentists, attorneys, restaurants, salons and more), and businesses can list under **any of the 4,044 Google Business Profile categories**
- **Real businesses on every page** (from OpenStreetMap) marked Unclaimed with a Claim button, so pages look populated and every one is a sales lead
- GoDaddy-style design: Abril Fatface headings, Archivo body text, both self-hosted (no Google Fonts call)
- Client listings with **LocalBusiness schema + sameAs social profile linking**
- **Auto-posting:** each update publishes to the listing, the city hub, RSS feeds, and can be pushed to Facebook, Instagram, LinkedIn, X, GBP and more through webhooks
- Add cities, listings and updates from the command line **or from a browser admin panel** at `/admin/`
- Static HTML, so it's fast, secure and cheap to host (free tiers on Netlify, Cloudflare Pages and Vercel work)

---

## 0. Put it live in 5 minutes (no terminal, no Git)

1. Log in at dash.cloudflare.com.
2. **Workers & Pages** > **Create** > **Pages** tab > **Upload assets**.
3. Name the project (e.g. `localpro-directory`) > **Create project**.
4. Drag in **directory-upload.zip** (the pre-built site) > **Deploy**.
5. Open the `*.pages.dev` link. Add your domain later under **Custom domains**.

To update later: open the project > **Create deployment** > drag in the new zip > **Deploy**.

Forms already work: they go through FormSubmit to the address in `formEndpoint` in `src/site.config.ts`. The **first** submission sends an activation email to that inbox; click it once and every form after that is delivered.

The demo build is marked noindex (robots.txt blocks crawlers) so Google won't index it before you set the real brand and domain. For the real launch build: set `name` and `url` in `src/site.config.ts`, then run `npm run build` and zip the contents of `dist/`.

## 1. Quick start for developers

```bash
npm install
npm run dev          # http://localhost:4321
npm run build        # outputs static site to /dist
```

Requires Node 18.20+ (Node 22 recommended).

## 2. Make it yours (edit ONE file)

Open `src/site.config.ts` and change:

| Setting | What it does |
|---|---|
| `name`, `logoText`, `tagline` | Brand shown site-wide |
| `url` | Your live domain (used for canonicals, sitemap, schema, RSS) |
| `email`, `phone` | Shown in footer and contact page |
| `formEndpoint` | Leave blank on Netlify, or paste a Formspree/Basin URL |
| `ga4` | Optional Google Analytics ID |
| `theme` | Brand colors for the whole site |
| `CATEGORIES` | Categories per city (each new one adds 500 pages) |
| `PLANS` | Pricing shown on `/get-listed/` |

Also update `site_url`, `display_url` and `repo` in `public/admin/config.yml`.

Then **delete the sample listings** in `src/content/listings/` and the sample posts in `src/content/posts/` (each is marked "Sample").

## 3. Deploy

**Netlify (recommended, forms work with zero setup)**
1. Push this folder to a GitHub repo.
2. Netlify > Add new site > Import from GitHub. Build settings come from `netlify.toml`.
3. Add your domain. Done. Form submissions show up under Netlify > Forms.

**Vercel:** build command `npm run build`, output folder `dist`. Set `formEndpoint` in the config since Vercel does not process forms.

### Cloudflare Pages (full setup)

1. **Push to GitHub.** Edit `src/site.config.ts` first (brand + `url` = your live domain).
2. **Create the project:** Cloudflare dashboard > Workers & Pages > Create application > Pages > Connect to Git > pick the repo.
   - Framework preset: **Astro**
   - Build command: `npm run build`
   - Build output directory: `dist`
   - Environment variable: `NODE_VERSION` = `22`
   - Save and Deploy. Every push to `main` redeploys automatically.
3. **Custom domain:** project > Custom domains > add your domain. It must match `url` in `site.config.ts` and `site_url` / `display_url` in `public/admin/config.yml`.
4. **Forms (required):** Cloudflare does not process forms. Create a form at Formspree (or Basin / Getform) and paste the endpoint into `formEndpoint` in `site.config.ts`. This powers `/get-listed/`, `/contact/` and `/post-update/`.
   - Note: `/post-update/` has an image upload field. Formspree only accepts file uploads on paid plans, so upgrade or remove that field.
5. **Deploy hook (for scheduled updates):** project > Settings > Builds > Deploy hooks > create one for branch `main`. Then in GitHub > repo Settings > Secrets and variables > Actions, add:
   - `BUILD_HOOK_URL` = the deploy hook URL
   - `AUTOPOST_WEBHOOKS` = your Zapier / Make webhook URL(s)
6. **Headers:** `public/_headers` is already included (security headers, long caching for `/_astro/*`, noindex on `/admin/`). Cloudflare applies it automatically.
7. **Admin panel login on Cloudflare:** the Netlify OAuth step in section 8 does not apply. Pick one:
   - **Easy:** local mode. Run `npx decap-server` and `npm run dev`, edit at `http://localhost:4321/admin/`, then push.
   - **Hosted login:** deploy a GitHub OAuth Worker (for example `sveltia-cms-auth`), create a GitHub OAuth App pointing to it, then add `base_url: https://your-worker.your-subdomain.workers.dev` under `backend:` in `public/admin/config.yml`.
8. **After the first deploy:**
   - Run `npm run autopost -- --mark-all-sent` once (then commit `.autopost-log.json`) so existing posts don't fire.
   - Delete the 3 sample listings and posts.
   - Submit `https://yourdomain.com/sitemap-index.xml` in Google Search Console.

Commit messages containing `[skip ci]` will not trigger a Cloudflare rebuild (the auto-post workflow uses this when saving its log).

## 4. Site structure

```
/                                   Home
/states/                            All states + every city
/florida/                           State page (10 city hubs)
/florida/port-st-lucie/             City hub (all listings, categories, FAQ, nearby cities)
/florida/port-st-lucie/plumbers/    City + category page (20 per city)
/categories/  /categories/plumbers/ Category across all 500 cities
/businesses/  /businesses/texas/  Full directory: every business by state, city and category
/listing/<id>/                      Business profile (schema, socials, updates)
/listing/<id>/updates/<post>/       Individual update
/updates/                           Sitewide latest updates
/feeds/all.xml  /feeds/<id>.xml     RSS feeds (sitewide + per business)
/get-listed/                        Pricing + signup form
/post-update/                       Form for clients to submit updates
/admin/                             Browser admin panel
/sitemap-index.xml  /robots.txt     Generated automatically
```

Page count = states + cities + (cities x categories) + listings + updates = about 10,600 files, safely under Cloudflare's 20,000 files per deployment free limit. Unclaimed places do not get their own page (a profile page is a perk of claiming), which is what keeps it under the limit. Check anytime with `npm run stats`.

## 5. Adding cities

Each new city instantly gets a hub page plus one page per category.

```bash
npm run add-city -- FL "Stuart" "Vero Beach" "Jupiter"
npm run add-city -- FL "Stuart" --intro "Custom intro paragraph for this hub."
npm run add-city -- --csv my-cities.csv              # rows: state,city
npm run add-city -- DC "Washington" --state-name "District of Columbia"
npm run remove-city -- FL "Stuart"
```

Or in the admin panel: **Locations > States & Cities**.

Cities live in `src/data/locations.json`. Optional custom intro paragraphs for any city hub go in `src/data/city-intros.json` (key format `FL:Port St. Lucie`). Cities without one get unique rotated copy automatically.

## 6. Adding a client listing

```bash
npm run add-listing                     # interactive, asks each question
```

or in one line:

```bash
npm run add-listing -- --name "Acme Roofing" --state FL --city "Port St. Lucie" \
  --category "Roofing contractor" --tier featured --phone "(772) 555-0100" \
  --website https://acmeroofing.com --facebook https://facebook.com/acme \
  --instagram https://instagram.com/acme --gbp "https://maps.app.goo.gl/xxxx"
```

Or in the admin panel: **Business Listings > New Listing**.

**Categories:** `--category` takes any Google Business Profile category name or id (`Plumber`, `Hair salon`, `dentist`, partial names work). The full list of 4,044 US categories is in `src/data/gbp-categories.json` and is the dropdown on the signup form. Each listing is automatically filed under one of the 20 city category pages (rules in `src/site.config.ts` > `CATEGORIES.match`). A category that fits none of the 20 still gets its profile page and shows on the city hub.

**Plans (tier):**
- `standard`: listed on city + category pages
- `featured`: pinned above standard listings, highlighted card, badge
- `exclusive`: the ONLY listing shown on that city + category page, plus a spotlight on the city hub

**Service areas:** add `serviceAreas` (other cities in the same state) to show one listing on multiple city hubs.

**Hide a listing** (client cancels): set `"active": false`. The page disappears on the next build.

**How the social linking works:** every social URL on a listing is shown as a link AND written into `LocalBusiness` JSON-LD as `sameAs`. That is the structured data search engines use to tie a business's profiles together as one entity. Include the Google Business Profile link whenever possible.

## 6b. Real businesses on every page (unclaimed places)

The goal: **at least one real business in every category in every city**, shown as **Unclaimed** with a **Claim This Listing** button. Every one is a sales lead.

Places live in `src/data/places/<STATE>.json` (not in listings). They show on the city hub and city + category pages with name, category, address, phone and website, but no profile page. When the owner claims, they get the full profile page, social links (sameAs), updates and paid badges.

**What ships:** 60 hand-checked businesses in 20 showcase cities. **To fill all 500 cities, run the OpenStreetMap import once.**

**No terminal (recommended):** on GitHub open your repo > **Actions** > **Import businesses (OpenStreetMap)** > **Run workflow**. It runs on GitHub's servers (about 1 to 3 hours), saves after each state, and Cloudflare rebuilds the site when it finishes. Run it again any time to fill gaps; finished cities are skipped.

**Or from a terminal:**

```bash
npm run import-osm                                   # all 500 cities, 3 per category (about 1 to 2 hours)
npm run import-osm -- --state FL                     # one state
npm run import-osm -- --state FL --city "Port St. Lucie"
npm run import-osm -- --per 5                        # more per category
npm run import-osm -- --force                        # re-import cities already done
npm run build
```

It saves after every city, so you can stop it and run it again later and it picks up where it left off. It prefers independent businesses with a phone, website and address, skips chains, and keeps the hand-researched entries. Small towns may have gaps in some categories in OSM; those pages show a "Be the first" spot instead, which is also a pitch.

**License note (important):** OpenStreetMap data is © OpenStreetMap contributors under the ODbL. The footer carries the required attribution; keep it. If you sell the site, tell the buyer the business data comes from OSM under ODbL (share-alike applies to the business database itself, not to your site design or copy). The GBP category list is from lobstr.io, CC BY 4.0.

**Claims:** the Claim button opens `/get-listed/` with the business pre-filled and its place id in the `claim_listing` field of the email you receive.

```bash
npm run claim -- --list --state FL --city "Port St. Lucie"   # place ids in a city
npm run claim -- osm/node/123456789 --tier featured --email owner@biz.com   # paid: becomes a real listing with a profile page
npm run claim -- --remove osm/node/123456789                 # business closed or asked to be removed
npm run stats                                               # cities covered, places, listings
```

## 7. Posting updates + auto-posting

**Create an update**
```bash
npm run add-post                           # interactive
npm run add-post -- --listing acme-roofing --title "Free roof inspections" \
  --body "Book this week and get a free inspection." --link https://acmeroofing.com/book
npm run add-post -- --listing acme-roofing --title "Spring promo" --body "..." --date 2027-03-01   # scheduled
```
Or in the admin panel: **Updates > New Update**. A future date schedules it.

Clients can also submit updates at `/post-update/`. You get the submission by email (Netlify Forms or your form service) and publish it.

**Where each update shows up**
1. The business's listing page and its own page
2. The city hub's "Latest updates" section
3. `/updates/` and the homepage
4. RSS: `/feeds/all.xml` and `/feeds/<listing-id>.xml`
5. Social media, through the auto-poster (below)

**Connect auto-posting to social (once)**
1. In Zapier, create a Zap: trigger **Webhooks by Zapier > Catch Hook**. (Make, n8n and Pabbly work the same way.)
2. Add actions: Facebook Pages post, Instagram post, LinkedIn post, Buffer, GBP post, etc. Map the fields:
   - `social_text`: ready-made post text (title + body + link)
   - `image`, `link`, `title`, `business.name`, `business.city`, and so on
3. Copy `.env.example` to `.env` and paste the webhook URL into `AUTOPOST_WEBHOOKS`.
4. For a client who wants updates on THEIR own accounts, add `"webhooks": ["https://hooks.zapier.com/..."]` to their listing JSON.

**Send updates**
```bash
npm run autopost -- --dry-run      # preview what would be sent
npm run autopost                   # send all new, published updates
npm run autopost -- --mark-all-sent   # run once on a fresh install so old posts don't fire
```
Sent updates are tracked in `.autopost-log.json` so nothing posts twice. `AUTOPOST_TIERS=featured,exclusive` limits social pushing to paid upgrade tiers.

**Fully hands-free (GitHub Actions):** `.github/workflows/autopost.yml` runs automatically whenever an update is added (CLI or admin panel) and once a day for scheduled posts. Add these repo secrets:
- `AUTOPOST_WEBHOOKS` (required)
- `BUILD_HOOK_URL` (optional, from Netlify > Build hooks) so scheduled updates go live daily

It waits for the new page to be live before posting, so social links never 404.

## 8. Admin panel (`/admin/`)

Built on Decap CMS (free, open source). Manage listings, updates, cities and image uploads in the browser. Every save commits to GitHub and the site rebuilds automatically.

**Setup on Netlify:** set `repo` in `public/admin/config.yml` to your GitHub repo, then Netlify > Site configuration > Access & security > OAuth > Install provider > GitHub. Log in at `yourdomain.com/admin/` with GitHub.

**Local use (no login):** run `npx decap-server` in one terminal and `npm run dev` in another, then open `http://localhost:4321/admin/`.

## 9. SEO built in

- Unique titles, meta descriptions and canonicals on every page
- JSON-LD: Organization, WebSite + SearchAction, CollectionPage, ItemList, LocalBusiness (with sameAs, areaServed, services, hours), BlogPosting, FAQPage, BreadcrumbList
- Rotated intro copy so 500 city hubs don't all read the same, plus optional hand-written intros
- Internal linking: state > city > category > listing, nearby cities, cross-category links
- XML sitemap, robots.txt, RSS, clean trailing-slash URLs

## 10. Selling listings: suggested workflow

1. Pick a city + category page, e.g. `/florida/port-st-lucie/plumbers/`
2. Call the unclaimed businesses on it: "You're already listed, claim it free or take the featured spot." Empty categories are "be the first" pitches.
3. They sign up at `/get-listed/` (choose a plan; connect Stripe Payment Links or your invoicing tool)
4. `npm run add-listing`, then push. Live in minutes.
5. Turn on their webhook and every update they send you auto-posts to their socials.

## File map

```
src/site.config.ts          Brand, pricing, categories (edit first)
src/data/locations.json     States + cities
src/data/city-intros.json   Optional custom city hub intros
src/content/listings/*.json Claimed client listings (get profile pages)
src/data/places/*.json      Unclaimed real businesses (OSM + researched)
src/data/gbp-categories.json All 4,044 Google Business Profile categories
src/content/posts/*.md      Updates
src/lib/copy.ts             Page copy templates (edit to change wording sitewide)
src/pages/                  Page templates
src/styles/global.css       Styles
scripts/                    CLI tools (add-city, add-listing, add-post, autopost, claim, import-osm, stats)
public/admin/               Admin panel
```
