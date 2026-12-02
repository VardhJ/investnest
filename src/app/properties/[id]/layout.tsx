import type { Metadata } from 'next';
import { getPropertyById } from '@/lib/getProperty';
import JsonLd from '@/components/JsonLd';
import { isPropertyIndexable } from '@/lib/propertySeo';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.investnest.in';

function formatPrice(price: number | null | undefined): string {
  if (!price) return 'N/A';
  if (price >= 10000000) return `₹${(price / 10000000).toFixed(2)} Cr`;
  if (price >= 100000) return `₹${(price / 100000).toFixed(2)} L`;
  return `₹${price.toLocaleString('en-IN')}`;
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const { data, error } = await getPropertyById(id);

  // A transient database failure must not be reported to Google as a 404.
  // Let the error boundary render (5xx) so the URL can be recrawled later.
  if (error) {
    throw new Error(`Failed to load property ${id}: ${error.message}`);
  }

  if (!data) {
    return {
      title: 'Property Not Found',
      robots: { index: false, follow: true },
    };
  }

  const discountText = data.discount ? `, ${data.discount}% below market` : '';
  const areaText = data.area_sqft ? `, ${data.area_sqft} sq.ft` : '';
  const description = `${data.property_type || 'Property'} bank auction (SARFAESI) in ${data.location || data.city}, ${data.state}${areaText}. Reserve ${formatPrice(data.reserve_price)}${discountText}. Auctioned by ${data.bank}.`;

  const typeLabel = data.property_type
    ? data.property_type.charAt(0).toUpperCase() + data.property_type.slice(1)
    : 'Property';
  const rawCity = (data.city || '').trim();
  const cityLabel = rawCity.length > 22 ? (data.state || 'India') : (rawCity || data.state || 'India');
  const displayCity = cityLabel
    .toLowerCase()
    .replace(/\b[a-z]/g, (c: string) => c.toUpperCase());
  const indexable = isPropertyIndexable(data);

  return {
    title: `${typeLabel} Bank Auction in ${displayCity} by ${data.bank} - ${formatPrice(data.reserve_price)}`,
    description,
    alternates: { canonical: `${siteUrl}/properties/${id}` },
    robots: indexable ? { index: true, follow: true } : { index: false, follow: true },
    openGraph: {
      title: `${typeLabel} Bank Auction in ${data.city}`,
      description,
      type: 'website',
      images: data.photos?.[0]
        ? [{ url: data.photos[0], width: 800, height: 600, alt: data.title }]
        : [{ url: `${siteUrl}/og/default.png`, width: 1200, height: 630 }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${data.title} | Bank Auction`,
      description,
      images: data.photos?.[0] ? [data.photos[0]] : [`${siteUrl}/og/default.png`],
    },
  };
}

export default async function PropertyDetailLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { data, error } = await getPropertyById(id);

  if (error) {
    throw new Error(`Failed to load property ${id}: ${error.message}`);
  }

  const jsonLdProperty = data
    ? {
        '@context': 'https://schema.org',
        '@type': 'RealEstateListing',
        name: data.title,
        description: data.description || `${data.property_type} bank auction property in ${data.city}, ${data.state}`,
        url: `${siteUrl}/properties/${id}`,
        image: data.photos?.[0] || undefined,
        address: {
          '@type': 'PostalAddress',
          streetAddress: data.location || undefined,
          addressLocality: data.city,
          addressRegion: data.state,
          addressCountry: 'IN',
        },
        offers: {
          '@type': 'Offer',
          price: data.reserve_price,
          priceCurrency: 'INR',
          availability: 'https://schema.org/InStock',
        },
        floorSize: data.area_sqft
          ? { '@type': 'QuantitativeValue', value: data.area_sqft, unitCode: 'FTK' }
          : undefined,
      }
    : null;

  const jsonLdBreadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
      { '@type': 'ListItem', position: 2, name: 'Properties', item: `${siteUrl}/properties` },
      { '@type': 'ListItem', position: 3, name: data?.title || 'Property', item: `${siteUrl}/properties/${id}` },
    ],
  };

  return (
    <>
      {jsonLdProperty && <JsonLd data={jsonLdProperty} />}
      <JsonLd data={jsonLdBreadcrumb} />
      {children}
    </>
  );
}
