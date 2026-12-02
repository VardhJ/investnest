import { NextRequest, NextResponse } from 'next/server';

// Simple in-memory rate limiter for the public API.
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

const RATE_LIMIT = 100; // requests per window
const WINDOW_MS = 60 * 1000; // 1 minute

const CANONICAL_HOST = 'www.investnest.in';

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 1. One canonical hostname. Serving the same pages on the apex domain
  //    creates duplicate URLs that Google reports as alternate pages.
  const requestHost = (request.headers.get('x-forwarded-host') || request.headers.get('host') || '')
    .split(',')[0]
    .split(':')[0]
    .trim()
    .toLowerCase();

  if (
    process.env.NODE_ENV === 'production' &&
    (requestHost === 'investnest.in' || requestHost === 'investnest.com')
  ) {
    const url = request.nextUrl.clone();
    url.protocol = 'https:';
    url.host = CANONICAL_HOST;
    url.port = '';
    return NextResponse.redirect(url, 308);
  }

  // 2. Programmatic hub slugs are lowercase only. Fold /properties/city/Mumbai
  //    into /properties/city/mumbai instead of serving the same page twice.
  const hubMatch = pathname.match(/^\/properties\/(city|bank)\/([^/]+)\/?$/);
  if (hubMatch) {
    const [, kind, slug] = hubMatch;
    const lower = decodeURIComponent(slug).toLowerCase();
    if (slug !== lower) {
      const url = request.nextUrl.clone();
      url.pathname = `/properties/${kind}/${lower}`;
      return NextResponse.redirect(url, 308);
    }
  }

  // 3. Rate limit API routes.
  if (!pathname.startsWith('/api/')) {
    return NextResponse.next();
  }

  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
             request.headers.get('x-real-ip') ||
             'unknown';

  const now = Date.now();
  const entry = rateLimitMap.get(ip);

  if (!entry || now > entry.resetTime) {
    rateLimitMap.set(ip, { count: 1, resetTime: now + WINDOW_MS });
    return NextResponse.next();
  }

  if (entry.count >= RATE_LIMIT) {
    return NextResponse.json(
      { error: 'Too many requests. Please try again later.' },
      { status: 429, headers: { 'Retry-After': '60' } }
    );
  }

  entry.count++;
  return NextResponse.next();
}

export const config = {
  // Run on pages and APIs, but skip Next.js build assets and static files.
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|woff2?)$).*)'],
};
