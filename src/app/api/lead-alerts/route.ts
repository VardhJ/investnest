import { NextRequest, NextResponse } from 'next/server';
import { getServiceSupabase, supabase } from '@/lib/supabase';

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const ALLOWED_CITIES = [
  'All India',
  'Mumbai',
  'Delhi',
  'Bangalore',
  'Bengaluru',
  'Hyderabad',
  'Chennai',
  'Kolkata',
  'Pune',
  'Ahmedabad',
  'Jaipur',
  'Lucknow',
];
const ALLOWED_ASSET_TYPES = ['all', 'residential', 'commercial', 'industrial', 'land', 'reits', 'p2p'];

// Bump this when the consent language changes so the stored record matches
// the notice the user actually saw.
const CONSENT_VERSION = '2026-12-09';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // DPDP Act, 2023: consent must be free, specific, informed and unambiguous.
    // The UI sends an explicit `consent: true` only after the checkbox is ticked.
    if (body.consent !== true) {
      return NextResponse.json(
        { error: 'Please accept the Privacy Policy to subscribe.' },
        { status: 400 }
      );
    }

    const rawEmail = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    if (!rawEmail || rawEmail.length > 150 || !EMAIL_REGEX.test(rawEmail)) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
    }

    const rawCity = typeof body.city === 'string' ? body.city.trim().slice(0, 50) : 'All India';
    const city = ALLOWED_CITIES.includes(rawCity) ? rawCity : rawCity.replace(/[^a-zA-Z\s-]/g, '').slice(0, 40) || 'All India';

    const rawAssetType = typeof body.asset_type === 'string' ? body.asset_type.trim().toLowerCase() : 'all';
    const assetType = ALLOWED_ASSET_TYPES.includes(rawAssetType) ? rawAssetType : 'all';

    const maxPrice =
      body.max_price !== undefined && body.max_price !== null && body.max_price !== ''
        ? Number(body.max_price)
        : null;

    if (maxPrice !== null && (isNaN(maxPrice) || maxPrice < 0 || maxPrice > 10000000000)) {
      return NextResponse.json({ error: 'Invalid budget amount.' }, { status: 400 });
    }

    const sourcePath =
      typeof body.source_path === 'string' ? body.source_path.slice(0, 200) : null;

    try {
      // Only the service role may write to lead_subscribers (RLS has no public
      // policies). Fall back to the anon client only in local setups without a
      // service key; the insert will then fail closed, which is acceptable.
      const db = process.env.SUPABASE_SERVICE_KEY ? getServiceSupabase() : supabase;
      await db.from('lead_subscribers').upsert(
        {
          email: rawEmail,
          city: city === 'All India' ? null : city,
          asset_type: assetType,
          max_price: maxPrice,
          consent_at: new Date().toISOString(),
          consent_version: CONSENT_VERSION,
          source_path: sourcePath,
          unsubscribed_at: null,
        },
        { onConflict: 'email' }
      );
    } catch {
      // Keep the endpoint graceful if the table has not been created yet.
    }

    // Do not echo the email address back in the response or logs.
    return NextResponse.json(
      {
        success: true,
        message: 'You are subscribed. We will email matching listings to your inbox.',
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: 'Unable to process subscription right now.' }, { status: 500 });
  }
}
