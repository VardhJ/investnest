import { Suspense } from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Property } from '@/types';
import PropertiesClient from '../../PropertiesClient';
import JsonLd from '@/components/JsonLd';
import NextSteps from '@/components/NextSteps';
import { PROGRAMMATIC_CITIES, PROGRAMMATIC_BANKS, AUCTION_LEARN_GUIDES, bankHref, cityHref } from '@/data/hubs';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.investnest.in';

export { PROGRAMMATIC_CITIES };

export const revalidate = 300;

export function generateStaticParams() {
  return Object.keys(PROGRAMMATIC_CITIES).map((city) => ({ city }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ city: string }>;
}): Promise<Metadata> {
  const { city: citySlug } = await params;
  const info = PROGRAMMATIC_CITIES[citySlug.toLowerCase()];
  if (!info) return {};

  return {
    title: `Bank Auction Properties in ${info.name}`,
    description: `${info.description} Compare reserve prices against ${info.igrSource} benchmarks, EMD dates and active auction counts.`,
    alternates: {
      canonical: `${siteUrl}/properties/city/${citySlug.toLowerCase()}`,
    },
    openGraph: {
      title: `Bank-Seized Auction Properties in ${info.name} - 15-30% Below Market`,
      description: info.description,
      url: `${siteUrl}/properties/city/${citySlug.toLowerCase()}`,
      images: [{ url: `${siteUrl}/og/default.png`, width: 1200, height: 630 }],
    },
  };
}

export default async function CityPropertiesPage({
  params,
}: {
  params: Promise<{ city: string }>;
}) {
  const { city: citySlug } = await params;
  const info = PROGRAMMATIC_CITIES[citySlug.toLowerCase()];
  if (!info) notFound();

  let initialProperties: Property[] = [];
  try {
    const { data } = await supabase
      .from('properties')
      .select('*')
      .eq('status', 'active')
      .gte('auction_date', new Date().toISOString())
      .gt('reserve_price', 0)
      .ilike('city', `%${info.name}%`)
      .order('auction_date', { ascending: true })
      .limit(20);

    if (data && data.length > 0) {
      initialProperties = data.map((p: any) => ({
        id: p.id,
        title: p.title,
        bank: p.bank,
        branch: p.branch,
        location: p.location,
        city: p.city,
        state: p.state,
        propertyType: p.property_type,
        reservePrice: p.reserve_price,
        marketValue: p.market_value,
        discount: p.discount,
        auctionDate: p.auction_date,
        emd: p.emd,
        description: p.description,
        photos: p.photos || [],
        sourceUrl: p.source_url,
        status: p.status,
        createdAt: p.created_at,
        updatedAt: p.updated_at,
        firstSeenAt: p.first_seen_at,
        areaSqft: p.area_sqft,
        bedrooms: p.bedrooms,
        bathrooms: p.bathrooms,
        floor: p.floor,
        totalFloors: p.total_floors,
        parking: p.parking,
        amenities: p.amenities || [],
        possessionStatus: p.possession_status,
        constructionYear: p.construction_year,
        facing: p.facing,
        furnishing: p.furnishing,
      }));
    }
  } catch (e) {
    console.error('CityPropertiesPage SSR fetch error:', e);
  }

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
            { '@type': 'ListItem', position: 2, name: 'Auction Deals', item: `${siteUrl}/properties` },
            {
              '@type': 'ListItem',
              position: 3,
              name: `${info.name} Bank Auctions`,
              item: `${siteUrl}/properties/city/${citySlug.toLowerCase()}`,
            },
          ],
        }}
      />
      <Suspense fallback={<div className="min-h-screen bg-slate-50" />}>
        <PropertiesClient initialProperties={initialProperties} initialCity={info.name} />
      </Suspense>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14">
        <section className="mt-2 rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-base font-bold text-slate-900">Browse {info.name} auctions by bank</h2>
          <p className="mt-1 text-xs text-slate-500">
            Every public sector and private bank publishes its own sale notices. Pick a lender to see only its live inventory.
          </p>
          <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2">
            {Object.entries(PROGRAMMATIC_BANKS).map(([slug, bank]) => (
              <Link
                key={slug}
                href={bankHref(slug)}
                className="rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2.5 text-xs font-semibold text-slate-700 hover:border-emerald-500/60 hover:bg-emerald-50/40 hover:text-emerald-700 transition"
              >
                {bank.shortName}
              </Link>
            ))}
          </div>
        </section>

        <section className="mt-4 rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-base font-bold text-slate-900">Explore bank auctions in other cities</h2>
          <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
            {Object.entries(PROGRAMMATIC_CITIES)
              .filter(([slug]) => slug !== citySlug.toLowerCase())
              .map(([slug, city]) => (
                <Link
                  key={slug}
                  href={cityHref(slug)}
                  className="rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2.5 text-xs font-semibold text-slate-700 hover:border-emerald-500/60 hover:bg-emerald-50/40 hover:text-emerald-700 transition"
                >
                  {city.name}
                </Link>
              ))}
          </div>
        </section>

        <NextSteps
          title={`Before you bid in ${info.name}`}
          subtitle="Auction purchases are as-is and legally final. Work through these guides before you transfer an EMD."
          links={[
            ...AUCTION_LEARN_GUIDES.slice(0, 4).map((guide) => ({
              href: guide.href,
              label: guide.label,
              description: guide.description,
            })),
            {
              href: '/calculator',
              label: 'Compare the post-tax outcome',
              description: 'Model rental yield, stamp duty drag and exit tax against an FD or REIT.',
            },
            {
              href: '/properties',
              label: 'See every live auction',
              description: 'Filter the full national inventory by city, bank, price and property type.',
            },
          ]}
        />
      </div>
    </>
  );
}
