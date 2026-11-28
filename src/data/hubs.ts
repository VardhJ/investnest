// Shared city and bank hub definitions.
// Kept in one module so pages, sitemap and cross-link components stay in sync.

export interface CityHub {
  name: string;
  state: string;
  igrSource: string;
  description: string;
}

export interface BankHub {
  shortName: string;
  fullName: string;
  dbMatch: string;
  description: string;
}

export const PROGRAMMATIC_CITIES: Record<string, CityHub> = {
  mumbai: {
    name: 'Mumbai',
    state: 'Maharashtra',
    igrSource: 'Maharashtra IGR Ready Reckoner 2026',
    description:
      'Verified SARFAESI bank-seized residential flats, commercial offices, and industrial properties across Mumbai, Thane, and Navi Mumbai.',
  },
  delhi: {
    name: 'Delhi',
    state: 'Delhi NCR',
    igrSource: 'Delhi Circle Rate 2026',
    description:
      'Distressed bank auction residential floors, commercial shops, and industrial plots across New Delhi and NCR.',
  },
  bangalore: {
    name: 'Bangalore',
    state: 'Karnataka',
    igrSource: 'Karnataka Kaveri Guidance Value 2026',
    description:
      'Bank-seized apartments, villa plots, and IT corridor commercial properties auctioned by public and private banks in Bengaluru.',
  },
  hyderabad: {
    name: 'Hyderabad',
    state: 'Telangana',
    igrSource: 'Telangana Registration Market Value 2026',
    description:
      'SARFAESI e-auction flats, commercial buildings, and open plots in Hyderabad, Secunderabad, and Ranga Reddy districts.',
  },
  chennai: {
    name: 'Chennai',
    state: 'Tamil Nadu',
    igrSource: 'Tamil Nadu TNREGINET Guideline Value 2026',
    description:
      'Bank-foreclosed residential flats, industrial sheds, and plots across Chennai, Kancheepuram, and Tiruvallur.',
  },
  kolkata: {
    name: 'Kolkata',
    state: 'West Bengal',
    igrSource: 'West Bengal IGR Circle Rate 2026',
    description:
      'Scheduled bank e-auction residential apartments, commercial units, and warehouses across Kolkata and Howrah.',
  },
  pune: {
    name: 'Pune',
    state: 'Maharashtra',
    igrSource: 'Maharashtra IGR Ready Reckoner 2026',
    description:
      'Bank-seized residential flats, MIDC industrial units, and commercial spaces in Pune and Pimpri-Chinchwad.',
  },
  ahmedabad: {
    name: 'Ahmedabad',
    state: 'Gujarat',
    igrSource: 'Gujarat Jantri Rate 2026',
    description:
      'SARFAESI bank auction tenements, commercial offices, and GIDC industrial properties in Ahmedabad and Gandhinagar.',
  },
  jaipur: {
    name: 'Jaipur',
    state: 'Rajasthan',
    igrSource: 'Rajasthan DLC Rate 2026',
    description:
      'Distressed bank-seized residential plots, villas, and commercial properties across Jaipur.',
  },
  lucknow: {
    name: 'Lucknow',
    state: 'Uttar Pradesh',
    igrSource: 'UP DM Circle Rate 2026',
    description:
      'Bank e-auction residential houses, plots, and commercial godowns across Lucknow.',
  },
};

export const PROGRAMMATIC_BANKS: Record<string, BankHub> = {
  sbi: {
    shortName: 'SBI',
    fullName: 'State Bank of India (SBI)',
    dbMatch: 'STATE BANK OF INDIA',
    description:
      'Browse active State Bank of India (SBI) SARFAESI e-auction residential flats, plots, commercial offices, and industrial assets across India.',
  },
  pnb: {
    shortName: 'PNB',
    fullName: 'Punjab National Bank (PNB)',
    dbMatch: 'PUNJAB NATIONAL BANK',
    description:
      'Verified Punjab National Bank (PNB) foreclosed property auctions at 15-30% below circle and market valuations.',
  },
  'union-bank': {
    shortName: 'Union Bank',
    fullName: 'Union Bank of India',
    dbMatch: 'UNION BANK OF INDIA',
    description:
      'Active Union Bank of India SARFAESI property auctions including residential apartments, houses, land, and godowns.',
  },
  'bank-of-baroda': {
    shortName: 'Bank of Baroda',
    fullName: 'Bank of Baroda (BoB)',
    dbMatch: 'BANK OF BARODA',
    description:
      'Bank of Baroda (BoB) distressed property e-auctions across Mumbai, Gujarat, Delhi NCR, Bengaluru, and pan-India branches.',
  },
  'canara-bank': {
    shortName: 'Canara Bank',
    fullName: 'Canara Bank',
    dbMatch: 'CANARA BANK',
    description:
      'Canara Bank SARFAESI e-auction notices for residential flats, independent houses, commercial shops, and industrial land.',
  },
  hdfc: {
    shortName: 'HDFC',
    fullName: 'HDFC Bank',
    dbMatch: 'HDFC',
    description:
      'HDFC Bank seized residential and commercial properties available via public SARFAESI e-auction.',
  },
  icici: {
    shortName: 'ICICI',
    fullName: 'ICICI Bank',
    dbMatch: 'ICICI',
    description:
      'ICICI Bank SARFAESI auction properties across major Indian metro and tier-2 cities.',
  },
  axis: {
    shortName: 'Axis',
    fullName: 'Axis Bank',
    dbMatch: 'AXIS',
    description:
      'Axis Bank foreclosed residential and commercial properties listed for public bidding.',
  },
};

// Guides that apply to every bank and city hub. Deep links keep readers moving
// from a listing hub into the education layer instead of dead-ending.
export const AUCTION_LEARN_GUIDES = [
  { href: '/learn/sarfaesi-auctions', label: 'SARFAESI auctions explained', description: 'How banks seize and sell secured assets under the 2002 Act.' },
  { href: '/learn/sarfaesi-title-check', label: 'Property title verification', description: 'The 30-year title search and encumbrance checks to run before bidding.' },
  { href: '/learn/e-auction-participation', label: 'E-auction participation', description: 'Registration, EMD, bidding increments and payment timelines.' },
  { href: '/learn/mstc-e-auction-guide', label: 'MSTC registration and bidding', description: 'Step-by-step portal setup for first-time bidders.' },
  { href: '/learn/property-evaluation', label: 'How to evaluate a property', description: 'Circle rate, market value and repair cost benchmarks.' },
  { href: '/learn/deal-score-logic', label: 'How the deal score works', description: 'The valuation model behind every InvestNest listing.' },
];

export function cityHref(slug: string): string {
  return `/properties/city/${slug}`;
}

export function bankHref(slug: string): string {
  return `/properties/bank/${slug}`;
}

export function findCityHub(cityName: string | null | undefined): { slug: string; hub: CityHub } | null {
  if (!cityName) return null;
  const needle = cityName.trim().toLowerCase();
  for (const [slug, hub] of Object.entries(PROGRAMMATIC_CITIES)) {
    if (hub.name.toLowerCase() === needle) return { slug, hub };
  }
  // Common aliases seen in scraped data.
  const aliases: Record<string, string> = {
    bengaluru: 'bangalore',
    'new delhi': 'delhi',
    gurgaon: 'delhi',
    gurugram: 'delhi',
    noida: 'delhi',
  };
  const alias = aliases[needle];
  if (alias) return { slug: alias, hub: PROGRAMMATIC_CITIES[alias] };
  return null;
}

export function findBankHub(bankName: string | null | undefined): { slug: string; hub: BankHub } | null {
  if (!bankName) return null;
  const needle = bankName.trim().toUpperCase();
  for (const [slug, hub] of Object.entries(PROGRAMMATIC_BANKS)) {
    if (needle.includes(hub.dbMatch) || hub.dbMatch.includes(needle)) {
      return { slug, hub };
    }
  }
  return null;
}
