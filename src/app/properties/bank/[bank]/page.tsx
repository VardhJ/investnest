import { Suspense } from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Property } from '@/types';
import PropertiesClient from '../../PropertiesClient';
import JsonLd from '@/components/JsonLd';
import NextSteps from '@/components/NextSteps';
import { PROGRAMMATIC_BANKS, PROGRAMMATIC_CITIES, AUCTION_LEARN_GUIDES, bankHref, cityHref } from '@/data/hubs';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.investnest.in';

export { PROGRAMMATIC_BANKS };

export const revalidate = 300;

export function generateStaticParams() {
  return Object.keys(PROGRAMMATIC_BANKS).map((bank) => ({ bank }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ bank: string }>;
}): Promise<Metadata> {
  const { bank: bankSlug } = await params;
  const info = PROGRAMMATIC_BANKS[bankSlug.toLowerCase()];
  if (!info) return {};

  return {
    title: `${info.shortName} Bank Auction Properties`,
    description: `${info.description} Compare reserve prices, EMD requirements, and estimated market discounts.`,
    alternates: {
      canonical: `${siteUrl}/properties/bank/${bankSlug.toLowerCase()}`,
    },
    openGraph: {
      title: `${info.fullName} E-Auction Properties (15-30% Below Market)`,
      description: info.description,
      url: `${siteUrl}/properties/bank/${bankSlug.toLowerCase()}`,
      images: [{ url: `${siteUrl}/og/default.png`, width: 1200, height: 630 }],
    },
  };
}

export default async function BankPropertiesPage({
  params,
}: {
  params: Promise<{ bank: string }>;
}) {
  const { bank: bankSlug } = await params;
  const info = PROGRAMMATIC_BANKS[bankSlug.toLowerCase()];
  if (!info) notFound();

  let initialProperties: Property[] = [];
  try {
    const { data } = await supabase
      .from('properties')
      .select('*')
      .eq('status', 'active')
      .gte('auction_date', new Date().toISOString())
      .gt('reserve_price', 0)
      .ilike('bank', `%${info.dbMatch}%`)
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
    console.error('BankPropertiesPage SSR fetch error:', e);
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
              name: `${info.fullName} Auctions`,
              item: `${siteUrl}/properties/bank/${bankSlug.toLowerCase()}`,
            },
          ],
        }}
      />
      <Suspense fallback={<div className="min-h-screen bg-slate-50" />}>
        <PropertiesClient initialProperties={initialProperties} initialBank={info.shortName} />
      </Suspense>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14">
        <section className="mt-2 rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-base font-bold text-slate-900">Learn before you bid in {info.shortName} auctions</h2>
          <p className="mt-1 text-xs text-slate-500">
            The same statutory process applies to every {info.shortName} sale notice. Read the relevant section before you register or transfer an EMD.
          </p>
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {AUCTION_LEARN_GUIDES.map((guide) => (
              <Link
                key={guide.href}
                href={guide.href}
                className="group rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-3 hover:border-emerald-500/60 hover:bg-emerald-50/40 transition"
              >
                <span className="block text-xs font-bold text-slate-800 group-hover:text-emerald-700">
                  {guide.label}
                </span>
                <span className="mt-0.5 block text-[11px] leading-relaxed text-slate-500">
                  {guide.description}
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section className="mt-4 rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-base font-bold text-slate-900">Compare other bank auction hubs</h2>
          <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2">
            {Object.entries(PROGRAMMATIC_BANKS)
              .filter(([slug]) => slug !== bankSlug.toLowerCase())
              .map(([slug, bank]) => (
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
          <h2 className="text-base font-bold text-slate-900">Browse auctions by city</h2>
          <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
            {Object.entries(PROGRAMMATIC_CITIES).map(([slug, city]) => (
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
          title="Keep the analysis moving"
          subtitle="Once you have shortlisted a property, stress test the numbers and the tax outcome before you bid."
          links={[
            {
              href: '/calculator',
              label: 'Post-tax yield comparator',
              description: 'Compare this purchase against an FD, REIT, bond or P2P lending after tax.',
            },
            {
              href: '/properties',
              label: 'Full national auction inventory',
              description: 'Filter every live listing by city, bank, reserve price and property type.',
            },
            {
              href: '/reits',
              label: 'REIT and InvIT screener',
              description: 'Check whether a listed trust gives you better risk-adjusted income.',
            },
            {
              href: '/p2p/platforms',
              label: 'P2P watchdog scorecard',
              description: 'Audit the 28 RBI-registered platforms before considering unsecured credit.',
            },
          ]}
        />
      </div>
    </>
  );
}
