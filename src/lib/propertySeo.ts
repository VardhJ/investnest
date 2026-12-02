// Shared rules for when a scraped property notice is worth indexing.
// The scraper stores thousands of notices. Many are stale, duplicated,
// or missing the fields that make a detail page useful, so we only let
// search engines index the subset that has real, current information.

export interface PropertySeoFields {
  status?: string | null;
  reserve_price?: number | null;
  city?: string | null;
  auction_date?: string | null;
}

export function isPropertyIndexable(property: PropertySeoFields | null | undefined): boolean {
  if (!property) return false;

  if ((property.status || '').toLowerCase() !== 'active') return false;
  if (!property.reserve_price || property.reserve_price <= 0) return false;

  const city = (property.city || '').trim().toLowerCase();
  if (!city || city === 'unknown') return false;

  if (!property.auction_date) return false;

  const auctionTime = new Date(property.auction_date).getTime();
  if (!Number.isFinite(auctionTime) || auctionTime < Date.now()) return false;

  return true;
}
