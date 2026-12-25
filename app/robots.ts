import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api", "/order", "/checkout"] }, sitemap: `${process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:4500"}/sitemap.xml` };
}
