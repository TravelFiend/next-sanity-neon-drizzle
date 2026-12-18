import { headers } from 'next/headers';

/**
 * Resolves the base URL for links in emails and redirects.
 * Automatically respects request headers (x-forwarded-host / host) so preview deployments,
 * local environments, and production environments generate links matching where the request originated.
 */
const getBaseUrl = async (): Promise<string> => {
  try {
    const headerList = await headers();
    const host = headerList.get('x-forwarded-host') || headerList.get('host');

    if (host) {
      const proto =
        headerList.get('x-forwarded-proto') ||
        (host.includes('localhost') || host.includes('127.0.0.1')
          ? 'http'
          : 'https');
      return `${proto}://${host}`;
    }
  } catch {
    // Falls back if called outside a Next.js request context
  }

  if (process.env.VERCEL_URL && process.env.VERCEL_ENV === 'preview') {
    return `https://${process.env.VERCEL_URL}`;
  }

  // Production or manual override
  if (process.env.NEXT_PUBLIC_RESEND_BASE_URL) {
    return process.env.NEXT_PUBLIC_RESEND_BASE_URL;
  }

  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }

  return 'http://localhost:3000';
};

export { getBaseUrl };
