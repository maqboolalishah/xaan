import type { Metadata } from "next";
import Link from "next/link";
import { ContentPage } from "@/components/store/content-page";
import { Look } from "@/components/home/look";
import { pages } from "@/content/pages";
import { LOOKS } from "@/lib/looks";
import { getShop } from "@/lib/store-data";

export const metadata: Metadata = { title: "About", description: "XAAN makes loud bags for full lives.", alternates: { canonical: "/about" } };
export default async function Page() {
  const { catalog } = await getShop();
  return (
    <>
      <ContentPage page={pages.about()}>
        <div className="mt-10 grid gap-4 md:mt-16 md:grid-cols-[1fr_1.6fr] md:gap-6">
          <Look look={LOOKS[3]} catalog={catalog} sizes="(min-width: 768px) 38vw, 100vw" className="h-[30rem] md:h-[40rem]" bagAt="right-[4%] bottom-[2%] w-[50%]" />
          <Look look={LOOKS[4]} catalog={catalog} sizes="(min-width: 768px) 60vw, 100vw" className="h-[30rem] md:h-[40rem]" bagAt="right-[3%] bottom-[2%] w-[44%]" />
        </div>
      </ContentPage>
      <section className="bg-lime"><div className="wrap flex flex-wrap items-end justify-between gap-6 py-14 md:py-20"><h2 className="display text-6xl md:text-8xl">Go on, fill one up.</h2><Link href="/shop" className="btn bg-choc text-white">Shop bags</Link></div></section>
    </>
  );
}
