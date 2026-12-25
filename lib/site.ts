// The site's public address, for search engines and link previews.
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const SITE = process.env.NEXT_PUBLIC_SITE_URL || (host ? `https://${host}` : "http://localhost:4500");
