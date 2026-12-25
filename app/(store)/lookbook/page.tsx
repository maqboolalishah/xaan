import type { Metadata } from "next";
import { Look } from "@/components/home/look";
import { LOOKS } from "@/lib/looks";
import { getShop } from "@/lib/store-data";

export const metadata: Metadata = { title: "Lookbook", description: "XAAN bags, out and about.", alternates: { canonical: "/lookbook" } };

const place = ["md:col-span-7", "md:col-span-5 md:mt-40", "md:col-span-5", "md:col-span-7", "md:col-span-6", "md:col-span-6 md:mt-24"];

export default async function Lookbook() {
  const { catalog } = await getShop();
  return (
    <div className="wrap pt-6 pb-24 md:pt-10">
      <h1 className="display text-7xl md:text-[11rem]">Seen outside</h1>
      <p className="mt-4 mb-10 max-w-md text-lg md:mb-16">Six ways to carry too much. Tap a photo to see the bag up close.</p>
      <div className="grid gap-4 md:grid-cols-12 md:items-start md:gap-6">
        {LOOKS.map((l, i) => <Look key={l.photo} look={l} catalog={catalog} sizes="(min-width: 768px) 55vw, 100vw" className={`aspect-[3/4] ${place[i]}`} eager={i === 0} />)}
      </div>
    </div>
  );
}
