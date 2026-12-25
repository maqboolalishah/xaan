import type { Metadata } from "next";
import Link from "next/link";
import { phone } from "@/lib/format";
import { getShop } from "@/lib/store-data";

export const metadata: Metadata = { title: "Contact", alternates: { canonical: "/contact" } };
export default async function Page() {
  const { settings: s } = await getShop();
  const ways = [
    s.whatsapp && ["WhatsApp", phone(s.whatsapp), `https://wa.me/${s.whatsapp}`],
    s.email && ["Email", s.email, `mailto:${s.email}`],
    s.instagram && ["Instagram", `@${s.instagram}`, `https://instagram.com/${s.instagram}`],
    s.tiktok && ["TikTok", `@${s.tiktok}`, `https://tiktok.com/@${s.tiktok}`],
  ].filter((x): x is string[] => Boolean(x));
  return (
    <div className="wrap min-h-[70svh] pt-6 pb-20 md:pt-10">
      <h1 className="display text-7xl md:text-[10rem]">Say hi</h1>
      {ways.length ? (
        <ul className="mt-8 grid gap-4 md:mt-12 md:grid-cols-2">{ways.map(([t, v, href]) => <li key={t}><a href={href} className="block rounded-3xl bg-milk p-6 transition-colors hover:bg-lime md:p-10"><span className="text-lg">{t}</span><span className="display mt-1 block text-3xl break-words md:text-5xl">{v}</span></a></li>)}</ul>
      ) : <p className="mt-6 max-w-md text-lg">Our contact details are on their way. Until then, your answer may already be on the questions page.</p>}
      <p className="mt-10 flex flex-wrap gap-3"><Link href="/track" className="btn bg-choc text-white">Track an order</Link><Link href="/faq" className="btn bg-lime">Read the questions</Link></p>
    </div>
  );
}
