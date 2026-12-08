// Centralized marketing/stat figures so counts don't drift across the site.
//
// SARFAESI_PROPERTY_COUNT_LABEL is intentionally rounded DOWN and kept
// conservative: auctions expire continuously, so a precise hard-coded number
// ("4,200+") silently becomes false. If you can, replace this with a live
// count from the `properties` table (status = active, auction_date >= now).
export const SARFAESI_PROPERTY_COUNT_LABEL = '4,000+';

// RBI list of registered NBFC-P2P entities as of 30 September 2026.
export const P2P_PLATFORM_COUNT = 28;

// Number of RBI-registered NBFC-P2P platforms, formatted for copy.
export const P2P_PLATFORM_COUNT_LABEL = `${P2P_PLATFORM_COUNT}`;
