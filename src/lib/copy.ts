import type { City, State } from './locations';
import { pick } from './locations';
import { CATEGORIES, SITE } from '../site.config';

type Cat = (typeof CATEGORIES)[number];

const list = (arr: readonly string[]) =>
  arr.length < 2 ? arr.join('') : `${arr.slice(0, -1).join(', ')} and ${arr[arr.length - 1]}`;

/* ---------- City hub ---------- */
const cityIntros = [
  (c: City) =>
    `Looking for a trusted local business in ${c.name}, ${c.state.abbr}? ${SITE.name} connects ${c.name} residents with local plumbers, contractors, dentists, attorneys, salons, restaurants and more, all in one place.`,
  (c: City) =>
    `${c.name} is one of the key markets in ${c.state.name}, and this hub brings together the local businesses people here actually call. Browse by category, check social profiles and read the latest updates from each business.`,
  (c: City) =>
    `From home repairs and auto service to healthcare, legal help and great places to eat, this ${c.name} directory makes it easy to find reliable local businesses serving ${c.name} and the surrounding ${c.state.name} area.`,
  (c: City) =>
    `This is your local guide to businesses in ${c.name}, ${c.state.name}. Every listing links to the company's verified social profiles and shares fresh updates, so you can see who is active and trusted before you call.`,
  (c: City) =>
    `Need a pro in ${c.name}? Start here. Our ${c.name}, ${c.state.abbr} directory organizes local companies by category so you can compare options, see real updates and contact the right business fast.`,
];

const cityWhy = [
  (c: City) =>
    `Businesses listed in ${c.name} get a dedicated profile page with structured data, linked social accounts and an update feed that keeps their information current across the web.`,
  (c: City) =>
    `Every ${c.name} listing is built to help customers verify a business quickly: contact details, service areas, hours, social links and recent posts all live on one page.`,
  (c: City) =>
    `Local customers in ${c.name} compare options online before they ever pick up the phone. A listing here puts a business in front of them with a clean profile and current updates.`,
];

export function cityIntro(c: City) {
  if (c.intro) return c.intro;
  return pick(cityIntros, c.slug + c.state.abbr)(c);
}
export const cityWhyCopy = (c: City) => pick(cityWhy, c.state.abbr + c.slug, 1)(c);

export const cityFaq = (c: City) => [
  {
    q: `How do I find a reliable local business in ${c.name}, ${c.state.abbr}?`,
    a: `Browse the categories on this page, open a business profile and check its linked social accounts and recent updates. Active, verified businesses post regularly and keep their details current.`,
  },
  {
    q: `How can my business get listed in the ${c.name} directory?`,
    a: `Visit our Get Listed page, choose a plan and tell us about your business. Your ${c.name} profile can go live quickly, with your social profiles connected and auto-posting enabled.`,
  },
  {
    q: `What categories are covered in ${c.name}?`,
    a: `The ${c.name} hub covers ${CATEGORIES.length} categories, including ${list(CATEGORIES.slice(0, 8).map((x) => x.name.toLowerCase()))}. Businesses can list under any of the 4,000+ Google Business Profile categories.`,
  },
  {
    q: `Do you list businesses outside ${c.name}?`,
    a: `Yes. ${SITE.name} covers 500 cities across all 50 states, including other ${c.state.name} cities like ${list(c.state.cities.filter((x) => x.slug !== c.slug).slice(0, 3).map((x) => x.name))}.`,
  },
];

/* ---------- Category page ---------- */
const catIntros = [
  (c: City, k: Cat) =>
    `Find trusted ${k.name.toLowerCase()} in ${c.name}, ${c.state.abbr}. This page lists local businesses such as ${list(k.examples.slice(0, 4).map((e) => e.toLowerCase()))} serving ${c.name} and nearby communities.`,
  (c: City, k: Cat) =>
    `Searching for ${k.name.toLowerCase()} in ${c.name}? Compare local businesses, check their social profiles and read their latest updates before you reach out.`,
  (c: City, k: Cat) =>
    `Our ${c.name} ${k.name.toLowerCase()} directory highlights local businesses ${c.state.name} customers rely on, from ${k.examples[0].toLowerCase()} to ${k.examples[k.examples.length - 1].toLowerCase()}.`,
  (c: City, k: Cat) =>
    `${c.name} residents can use this page to quickly find ${k.name.toLowerCase()} businesses with up-to-date contact details, linked social accounts and recent activity.`,
];
export const categoryIntro = (c: City, k: Cat) => pick(catIntros, c.slug + k.slug + c.state.abbr)(c, k);

export const categoryTips = (c: City, k: Cat) => [
  `Check that the business actively serves ${c.name} and your part of ${c.state.name}.`,
  `Open their linked social profiles and look for recent posts and real customer interaction.`,
  `Compare at least two or three ${k.name.toLowerCase()} before you commit.`,
  `Ask about licensing, insurance and written estimates where they apply.`,
];

/* ---------- State page ---------- */
const stateIntros = [
  (s: State) =>
    `Browse local businesses across ${s.name}. Our ${s.name} directory covers ${s.cities.length} major cities, including ${list(s.cities.slice(0, 4).map((c) => c.name))}, with listings for ${list(CATEGORIES.slice(0, 6).map((k) => k.name.toLowerCase()))} and more.`,
  (s: State) =>
    `Find trusted local businesses in ${s.name}. Pick a city below to browse ${CATEGORIES.length} categories of local pros near you.`,
  (s: State) =>
    `The ${s.name} business directory helps residents in ${list(s.cities.slice(0, 3).map((c) => c.name))} and beyond find local companies they can verify and trust.`,
];
export const stateIntro = (s: State) => pick(stateIntros, s.slug)(s);
