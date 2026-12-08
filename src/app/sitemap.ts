import { MetadataRoute } from 'next';
import { investmentProducts } from '@/data/products';
import { supabase } from '@/lib/supabase';
import { PROGRAMMATIC_CITIES, PROGRAMMATIC_BANKS } from '@/data/hubs';
import { isPropertyIndexable } from '@/lib/propertySeo';

const articleSlugs: Array<{ slug: string; updatedAt: string }> = [
  { slug: 'deal-score-logic', updatedAt: '2026-11-01' },
  { slug: 'mstc-e-auction-guide', updatedAt: '2026-11-01' },
  { slug: 'sarfaesi-auctions', updatedAt: '2026-11-01' },
  { slug: 'invest-reits-india', updatedAt: '2026-11-01' },
  { slug: 'p2p-lending-guide', updatedAt: '2026-11-01' },
  { slug: 'invoice-discounting', updatedAt: '2026-11-01' },
  { slug: 'fd-vs-mf', updatedAt: '2026-11-01' },
  { slug: 'property-evaluation', updatedAt: '2026-11-01' },
  { slug: 'understanding-risk', updatedAt: '2026-11-01' },
  { slug: 'tax-on-investments', updatedAt: '2026-11-01' },
  { slug: 'home-loan-guide', updatedAt: '2026-11-01' },
  { slug: 'credit-score-guide', updatedAt: '2026-11-01' },
  { slug: 'mutual-fund-sip', updatedAt: '2026-11-01' },
  { slug: 'e-auction-guide', updatedAt: '2026-11-01' },
  { slug: 'best-cities-real-estate', updatedAt: '2026-11-01' },
  { slug: 'gold-vs-real-estate', updatedAt: '2026-11-01' },
  { slug: 'nps-vs-ppf', updatedAt: '2026-11-01' },
  { slug: 'emergency-fund', updatedAt: '2026-11-01' },
  { slug: 'e-auction-participation', updatedAt: '2026-11-01' },
  { slug: 'best-cities-real-estate-2026', updatedAt: '2026-11-15' },
  { slug: 'sarfaesi-title-check', updatedAt: '2026-11-01' },
];

// Product last-updated dates (update when product page content changes)
const productUpdatedAt = '2026-11-01';
// Stable content dates. Never use new Date() here: a lastmod that changes on
// every request teaches Google to ignore the sitemap's recrawl hints.
const siteLastModified = '2026-11-27';
const hubLastModified = '2026-11-27';

// Keep the sitemap to a curated slice of the inventory. The database holds
// tens of thousands of scraped notices, most of which are stale or thin.
// Dumping all of them is what produced the "Discovered - currently not
// indexed" backlog, so only the soonest valid auctions are advertised.
const MAX_PROPERTY_URLS = 500;

// Refresh hourly so expired auctions drop out of the sitemap.
export const revalidate = 3600;

interface SitemapPropertyRow {
  id: string;
  city: string | null;
  state: string | null;
  status: string | null;
  reserve_price: number | null;
  auction_date: string | null;
  updated_at: string | null;
  first_seen_at: string | null;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.investnest.in';

  const staticPages: MetadataRoute.Sitemap = [
    { url: baseUrl, lastModified: new Date(siteLastModified), changeFrequency: 'daily', priority: 1 },
    { url: `${baseUrl}/properties`, lastModified: new Date(siteLastModified), changeFrequency: 'daily', priority: 0.9 },
    { url: `${baseUrl}/reits`, lastModified: new Date(siteLastModified), changeFrequency: 'daily', priority: 0.9 },
    { url: `${baseUrl}/sm-reit-index`, lastModified: new Date('2026-12-09'), changeFrequency: 'weekly', priority: 0.8 },
    { url: `${baseUrl}/products`, lastModified: new Date(siteLastModified), changeFrequency: 'weekly', priority: 0.8 },
    { url: `${baseUrl}/p2p`, lastModified: new Date(siteLastModified), changeFrequency: 'weekly', priority: 0.8 },
    { url: `${baseUrl}/p2p/platforms`, lastModified: new Date(siteLastModified), changeFrequency: 'weekly', priority: 0.85 },
    { url: `${baseUrl}/p2p/regulatory`, lastModified: new Date(productUpdatedAt), changeFrequency: 'weekly', priority: 0.6 },
    { url: `${baseUrl}/learn`, lastModified: new Date('2026-11-15'), changeFrequency: 'weekly', priority: 0.8 },
    { url: `${baseUrl}/calculator`, lastModified: new Date(siteLastModified), changeFrequency: 'monthly', priority: 0.75 },
    { url: `${baseUrl}/analytics`, lastModified: new Date(siteLastModified), changeFrequency: 'weekly', priority: 0.6 },
  ];

  const productPages: MetadataRoute.Sitemap = investmentProducts.map(product => ({
    url: `${baseUrl}/products/${product.id}`,
    lastModified: new Date(productUpdatedAt),
    changeFrequency: 'monthly',
    priority: 0.7,
  }));

  const articlePages: MetadataRoute.Sitemap = articleSlugs.map(({ slug, updatedAt }) => ({
    url: `${baseUrl}/learn/${slug}`,
    lastModified: new Date(updatedAt),
    changeFrequency: 'monthly',
    priority: 0.7,
  }));

  const cityHubPages: MetadataRoute.Sitemap = Object.keys(PROGRAMMATIC_CITIES).map((city) => ({
    url: `${baseUrl}/properties/city/${city}`,
    lastModified: new Date(hubLastModified),
    changeFrequency: 'daily',
    priority: 0.85,
  }));

  const bankHubPages: MetadataRoute.Sitemap = Object.keys(PROGRAMMATIC_BANKS).map((bank) => ({
    url: `${baseUrl}/properties/bank/${bank}`,
    lastModified: new Date(hubLastModified),
    changeFrequency: 'daily',
    priority: 0.85,
  }));

  // Fetch only current, complete auction notices for the sitemap. Expired
  // notices, stale undated rows and placeholder cities are excluded because
  // their detail pages are marked noindex.
  let propertyPages: MetadataRoute.Sitemap = [];
  try {
    const { data: properties, error } = await supabase
      .from('properties')
      .select('id, city, state, status, reserve_price, auction_date, updated_at, first_seen_at')
      .eq('status', 'active')
      .gte('auction_date', new Date().toISOString())
      .gt('reserve_price', 0)
      .order('auction_date', { ascending: true })
      .limit(MAX_PROPERTY_URLS);

    if (error) throw error;

    const seen = new Set<string>();
    propertyPages = ((properties || []) as SitemapPropertyRow[])
      .filter((p) => isPropertyIndexable(p))
      .flatMap((p) => {
        const url = `${baseUrl}/properties/${p.id}`;
        if (seen.has(url)) return [];
        seen.add(url);
        const lastModified = p.updated_at || p.first_seen_at;
        return [{
          url,
          ...(lastModified ? { lastModified: new Date(lastModified) } : {}),
          changeFrequency: 'weekly' as const,
          priority: 0.7,
        }];
      });
  } catch (e) {
    // Sitemap still generates without properties if Supabase is unreachable
    console.error('Sitemap: failed to fetch properties', e);
  }

  return [
    ...staticPages,
    ...cityHubPages,
    ...bankHubPages,
    ...productPages,
    ...articlePages,
    ...propertyPages,
  ];
}
