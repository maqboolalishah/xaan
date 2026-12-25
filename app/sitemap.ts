import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { data } from "@/lib/data";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:4500";
  const pages = ["", "/shop", "/drops", "/charms", "/lookbook", "/about", "/faq", "/shipping-returns", "/contact", "/privacy", "/terms"];
  return [...pages.map((p) => ({ url: site + p })), ...(await data.listProducts()).map((p) => ({ url: `${site}/product/${p.slug}` }))];
}
