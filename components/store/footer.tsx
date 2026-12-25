import Link from "next/link";
import { data } from "@/lib/data";
import { Wordmark } from "../wordmark";

export async function Footer() {
  const s = await data.getSettings();
  const cols = [
    { title: "Shop", links: [["/shop", "All bags"], ["/drops", "New drops"], ["/charms", "Charms"], ["/lookbook", "Lookbook"]] },
    { title: "Help", links: [["/track", "Track an order"], ["/shipping-returns", "Delivery and returns"], ["/faq", "Questions"], ["/contact", "Contact"]] },
    { title: "XAAN", links: [["/about", "About"], ["/privacy", "Privacy"], ["/terms", "Terms"]] },
  ];
  const social = [s.instagram && [`https://instagram.com/${s.instagram}`, "Instagram"], s.tiktok && [`https://tiktok.com/@${s.tiktok}`, "TikTok"], s.whatsapp && [`https://wa.me/${s.whatsapp}`, "WhatsApp"]].filter(Boolean) as string[][];
  return (
    <footer className="overflow-hidden bg-choc text-white">
      <div className="wrap grid grid-cols-2 gap-x-6 gap-y-10 pt-16 pb-14 md:grid-cols-[2fr_1fr_1fr_1fr] md:pt-24">
        <p className="display col-span-2 max-w-md text-4xl md:col-span-1 md:text-5xl">Made to be stuffed, dropped and shown off.</p>
        {cols.map((c) => (
          <div key={c.title}>
            <h2 className="font-semibold text-lime">{c.title}</h2>
            <ul className="mt-2">
              {[...c.links, ...(c.title === "XAAN" ? social : [])].map(([href, label]) => <li key={href}><Link href={href} className="inline-block py-1.5 decoration-lime decoration-2 underline-offset-4 hover:underline">{label}</Link></li>)}
            </ul>
          </div>
        ))}
      </div>
      <p className="wrap pb-6 text-sm">© {new Date().getFullYear()} XAAN. Made in Pakistan.</p>
      <Wordmark className="mx-auto -mb-[5vw] w-[calc(100%-2rem)] max-w-[88rem] text-lime md:w-[calc(100%-4rem)]" />
    </footer>
  );
}
