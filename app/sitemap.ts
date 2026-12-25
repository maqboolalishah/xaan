import { SITE } from "@/lib/site";
import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { data } from "@/lib/data";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const site = SITE;
  const pages = ["", "/shop", "/drops", "/charms", "/lookbook", "/about", "/faq", "/shipping-returns", "/contact", "/privacy", "/terms"];
  return [...pages.map((p) => ({ url: site + p })), ...(await data.listProducts()).map((p) => ({ url: `${site}/product/${p.slug}` }))];
}
