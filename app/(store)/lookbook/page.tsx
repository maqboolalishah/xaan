import type { Metadata } from "next";
import { Look } from "@/components/home/look";
import { LOOKS } from "@/lib/looks";
import { getShop } from "@/lib/store-data";

export const metadata: Metadata = { title: "Lookbook", description: "XAAN bags, out and about.", alternates: { canonical: "/lookbook" } };

const place = ["md:col-span-7 h-[36rem] md:h-[52rem]", "md:col-span-5 h-[30rem] md:h-[38rem] md:mt-40", "md:col-span-5 h-[30rem] md:h-[42rem]", "md:col-span-7 h-[36rem] md:h-[52rem] md:-mt-10", "md:col-span-6 h-[32rem] md:h-[44rem]", "md:col-span-6 h-[32rem] md:h-[44rem] md:mt-24"];
const bag = ["right-[3%] bottom-[2%] w-[50%]", "left-[4%] bottom-[2%] w-[54%]", "right-[4%] bottom-[2%] w-[58%]", "left-[3%] bottom-[2%] w-[44%]", "right-[4%] bottom-[2%] w-[54%]", "left-[4%] bottom-[2%] w-[46%]"];

export default async function Lookbook() {
  const { catalog } = await getShop();
  return (
    <div className="wrap pt-6 pb-24 md:pt-10">
      <h1 className="display text-7xl md:text-[11rem]">Seen outside</h1>
      <p className="mt-4 mb-10 max-w-md text-lg md:mb-16">Six ways to carry too much. Tap a bag to see it up close.</p>
      <div className="grid gap-4 md:grid-cols-12 md:gap-6">
        {LOOKS.map((l, i) => <Look key={l.photo} look={l} catalog={catalog} sizes="(min-width: 768px) 55vw, 100vw" className={place[i]} bagAt={bag[i]} eager={i === 0} />)}
      </div>
    </div>
  );
}
