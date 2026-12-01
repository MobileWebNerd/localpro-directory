/**
 * SITE CONFIG
 * This is the only file a new owner MUST edit before launch.
 * Change the brand, domain, pricing, contact details and form endpoint here.
 * Every page on the site reads from this file.
 */

export const SITE = {
  // Brand
  name: 'LocalPro Directory',
  tagline: 'Find trusted local businesses in 500 cities across all 50 states',
  // Production URL, no trailing slash. Used for canonical tags, sitemap and RSS.
  url: 'https://www.example-directory.com',
  logoText: 'LocalPro',
  email: 'listings@example-directory.com',
  phone: '(555) 555-0100',

  // Where form submissions go (Get Listed, Contact, Post an Update):
  //  ''          = works anywhere with zero setup: opens the visitor's email app addressed to `email` above
  //  'https://formsubmit.co/you@email.com' = FormSubmit (free, no account; confirm the activation email on first submit)
  //  'https://formspree.io/f/xxxx' = a Formspree / Basin / Getform endpoint
  //  'netlify'   = only if you host on Netlify (forms are collected in the Netlify dashboard)
  formEndpoint: 'https://formsubmit.co/mobilewebnerd@gmail.com',

  // Optional analytics. Paste a GA4 measurement ID like 'G-XXXXXXX' or leave blank.
  ga4: '',

  // Theme colors (CSS). Swap these to rebrand the whole site.
  theme: {
    brand: '#00777a',
    brandDark: '#005a5c',
    accent: '#e8590c',
    ink: '#111111',
    muted: '#5c6461',
    bg: '#ffffff',
    bgAlt: '#f4f6f5',
    border: '#e2e6e4',
  },

  // Social profiles for the directory itself (optional)
  social: {
    facebook: '',
    instagram: '',
    x: '',
    linkedin: '',
  },
};

/**
 * CATEGORY GROUPS
 * Each group gets its own page in every city (500 cities x 20 groups = 10,000 pages).
 * Listings use an exact Google Business Profile category (all 4,000+ are available,
 * see src/data/gbp-categories.json). A listing shows on a group page when its GBP
 * category matches the group's `match` pattern or is listed in `gcids`.
 * Cloudflare's free plan allows 20,000 files per site, so keep groups x cities under ~18,000.
 *
 *  - gcid:    the default GBP category for businesses imported into this group
 *  - match:   regex tested against GBP category names (case-insensitive)
 *  - osm:     OpenStreetMap tag filters used by `npm run import-osm`
 */
export const CATEGORIES = [
  { slug: 'plumbers', name: 'Plumbers', singular: 'Plumber', icon: '🔧', gcid: 'plumber',
    match: 'plumb|drainage service|septic|water heater', examples: ['Plumber', 'Drainage service', 'Septic system service', 'Water heater installation'],
    osm: ['craft=plumber'] },
  { slug: 'electricians', name: 'Electricians', singular: 'Electrician', icon: '⚡', gcid: 'electrician',
    match: '^electrician|electrical (installation|repair|engineer)|lighting contractor|generator', examples: ['Electrician', 'Electrical installation service', 'Lighting contractor'],
    osm: ['craft=electrician'] },
  { slug: 'hvac', name: 'HVAC & Air Conditioning', singular: 'HVAC Contractor', icon: '❄️', gcid: 'hvac_contractor',
    match: 'hvac|air conditioning|heating contractor|furnace|air duct', examples: ['HVAC contractor', 'Air conditioning contractor', 'Furnace repair service', 'Air duct cleaning service'],
    osm: ['craft=hvac', 'craft=heating_engineer'] },
  { slug: 'roofers', name: 'Roofers', singular: 'Roofing Contractor', icon: '🏠', gcid: 'roofing_contractor',
    match: 'roof|gutter', examples: ['Roofing contractor', 'Gutter service'],
    osm: ['craft=roofer'] },
  { slug: 'contractors', name: 'Contractors & Remodelers', singular: 'General Contractor', icon: '🔨', gcid: 'general_contractor',
    match: 'general contractor|remodel|construction company|builder|carpenter|handyman|painter|flooring|concrete contractor|fence contractor|deck builder|drywall|cabinet maker|countertop', examples: ['General contractor', 'Kitchen remodeler', 'Painter', 'Flooring contractor', 'Handyman'],
    osm: ['craft=builder', 'craft=carpenter', 'craft=painter', 'craft=floorer'] },
  { slug: 'landscaping', name: 'Landscaping & Lawn Care', singular: 'Landscaper', icon: '🌿', gcid: 'landscaper',
    match: 'landscap|lawn|tree service|gardener|irrigation|sod supplier', examples: ['Landscaper', 'Lawn care service', 'Tree service', 'Irrigation equipment supplier'],
    osm: ['craft=gardener', 'craft=landscaper'] },
  { slug: 'cleaning', name: 'Cleaning Services', singular: 'Cleaning Service', icon: '🧽', gcid: 'house_cleaning_service',
    match: 'cleaning service|janitorial|maid|pressure washing|window cleaning|carpet cleaning|upholstery cleaning', examples: ['House cleaning service', 'Commercial cleaning service', 'Carpet cleaning service', 'Pressure washing service'],
    osm: ['craft=cleaning', 'craft=window_cleaner', 'office=cleaning'] },
  { slug: 'pest-control', name: 'Pest Control', singular: 'Pest Control Service', icon: '🐜', gcid: 'pest_control_service',
    match: 'pest control|exterminator|termite|wildlife', examples: ['Pest control service', 'Termite control service'],
    osm: ['craft=pest_control', 'shop=pest_control', 'office=pest_control'] },
  { slug: 'auto-repair', name: 'Auto Repair', singular: 'Auto Repair Shop', icon: '🚗', gcid: 'auto_repair_shop',
    match: 'auto repair|car repair|auto body|tire shop|oil change|brake shop|transmission shop|mechanic|auto glass|smog', examples: ['Auto repair shop', 'Auto body shop', 'Tire shop', 'Oil change service'],
    osm: ['shop=car_repair', 'shop=tyres'] },
  { slug: 'dentists', name: 'Dentists', singular: 'Dentist', icon: '🦷', gcid: 'dentist',
    match: 'dentist|dental clinic|orthodont|endodont|periodont|prosthodont|oral surgeon', examples: ['Dentist', 'Cosmetic dentist', 'Orthodontist', 'Pediatric dentist'],
    osm: ['amenity=dentist', 'healthcare=dentist'] },
  { slug: 'doctors', name: 'Doctors & Clinics', singular: 'Medical Clinic', icon: '🩺', gcid: 'medical_clinic',
    match: '^doctor$|medical clinic|family practice physician|internist|pediatrician|urgent care|walk-in clinic|general practitioner|dermatologist|optometrist', examples: ['Medical clinic', 'Family practice physician', 'Urgent care center', 'Dermatologist', 'Pediatrician'],
    osm: ['amenity=doctors', 'amenity=clinic', 'healthcare=doctor', 'healthcare=clinic'] },
  { slug: 'chiropractors', name: 'Chiropractors & Physical Therapy', singular: 'Chiropractor', icon: '💆', gcid: 'chiropractor',
    match: 'chiropract|physical therap|physiotherap|sports massage', examples: ['Chiropractor', 'Physical therapist', 'Physical therapy clinic'],
    osm: ['healthcare=chiropractor', 'healthcare:speciality=chiropractic', 'healthcare=physiotherapist'] },
  { slug: 'veterinarians', name: 'Veterinarians & Pet Care', singular: 'Veterinarian', icon: '🐾', gcid: 'veterinarian',
    match: 'veterinar|animal hospital|pet groomer|dog trainer|pet sitter|dog walker|kennel|pet boarding|dog day care', examples: ['Veterinarian', 'Animal hospital', 'Pet groomer', 'Dog trainer'],
    osm: ['amenity=veterinary', 'shop=pet_grooming'] },
  { slug: 'attorneys', name: 'Attorneys', singular: 'Attorney', icon: '⚖️', gcid: 'lawyer',
    match: 'attorney|law firm|^lawyer|legal services|notary', examples: ['Attorney', 'Personal injury attorney', 'Family law attorney', 'Estate planning attorney', 'Criminal justice attorney'],
    osm: ['office=lawyer', 'office=notary'] },
  { slug: 'accountants', name: 'Accountants & Tax', singular: 'Accountant', icon: '🧾', gcid: 'accountant',
    match: 'accountant|accounting|tax (preparation|consultant|advisor)|bookkeeping|payroll|auditor', examples: ['Accountant', 'Certified public accountant', 'Tax preparation service', 'Bookkeeping service'],
    osm: ['office=accountant', 'office=tax_advisor'] },
  { slug: 'insurance', name: 'Insurance Agents', singular: 'Insurance Agency', icon: '🛡️', gcid: 'insurance_agency',
    match: 'insurance', examples: ['Insurance agency', 'Auto insurance agency', 'Life insurance agency', 'Home insurance agency'],
    osm: ['office=insurance'] },
  { slug: 'real-estate', name: 'Real Estate', singular: 'Real Estate Agency', icon: '🏡', gcid: 'real_estate_agency',
    match: 'real estate|realtor|property management|mortgage', examples: ['Real estate agency', 'Real estate agent', 'Property management company', 'Mortgage broker'],
    osm: ['office=estate_agent', 'shop=estate_agent', 'office=property_management'] },
  { slug: 'restaurants', name: 'Restaurants', singular: 'Restaurant', icon: '🍽️', gcid: 'restaurant',
    match: 'restaurant|pizzeria|steak house|sushi|diner$|bistro|brunch', examples: ['Restaurant', 'Italian restaurant', 'Mexican restaurant', 'Seafood restaurant', 'Pizza restaurant'],
    osm: ['amenity=restaurant'] },
  { slug: 'salons-spas', name: 'Salons & Spas', singular: 'Beauty Salon', icon: '💇', gcid: 'beauty_salon',
    match: 'salon|barber|day spa|medical spa|massage|waxing|eyebrow|eyelash|nail|beauty', examples: ['Hair salon', 'Barber shop', 'Nail salon', 'Day spa', 'Medical spa'],
    osm: ['shop=hairdresser', 'shop=beauty', 'shop=massage'] },
  { slug: 'gyms-fitness', name: 'Gyms & Fitness', singular: 'Gym', icon: '🏋️', gcid: 'gym',
    match: '^gym$|fitness|yoga studio|pilates|personal trainer|boxing gym|crossfit|martial arts', examples: ['Gym', 'Fitness center', 'Yoga studio', 'Personal trainer', 'Martial arts school'],
    osm: ['leisure=fitness_centre', 'sport=yoga'] },
] as const;

/** GBP category names matching this never map to a group page (supply stores, schools, parks...) */
export const GROUP_EXCLUDE = 'supply store|supplier|wholesaler|school|vending|auditorium|sunroof|wildlife (park|refuge|and)|equipment|manufacturer';

/**
 * LISTING PLANS
 * Shown on the /get-listed page. Edit prices and features to match how you sell.
 */
export const PLANS = [
  {
    id: 'standard',
    name: 'Standard Listing',
    price: 49,
    period: '/mo',
    features: [
      'Business profile page with NAP + map link',
      'Social profiles linked with sameAs schema',
      'LocalBusiness structured data',
      'Listed on city + category pages',
      'Up to 4 auto-posted updates per month',
    ],
  },
  {
    id: 'featured',
    name: 'Featured Listing',
    price: 99,
    period: '/mo',
    highlight: true,
    features: [
      'Everything in Standard',
      'Pinned to top of city hub + category page',
      'Featured badge and highlighted card',
      'Unlimited auto-posted updates',
      'Updates pushed to social via webhook',
      'Own RSS feed for syndication',
    ],
  },
  {
    id: 'exclusive',
    name: 'City Exclusive',
    price: 299,
    period: '/mo',
    features: [
      'Everything in Featured',
      'Only business shown in your category for the city',
      'Homepage of city hub banner placement',
      'Priority support',
    ],
  },
];
