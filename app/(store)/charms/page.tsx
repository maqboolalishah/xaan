import type { Metadata } from "next";
import { CharmBar } from "@/components/home/charm-bar";
import { ProductCard } from "@/components/store/product-card";
import { charmBag } from "@/lib/catalog";
import { getShop } from "@/lib/store-data";

export const metadata: Metadata = { title: "Charms", description: "Drag charms onto your bag and make it yours.", alternates: { canonical: "/charms" } };

export default async function Charms() {
  const { catalog } = await getShop();
  const bag = charmBag(catalog);
  const charms = catalog.filter((p) => p.category === "charm");
  const H = bag ? "h2" : "h1";
  return (
    <>
      {bag ? <CharmBar bag={bag} heading="h1" /> : null}
      <section aria-labelledby="all" className="wrap py-16 md:py-24">
        <H id="all" className="display mb-8 text-6xl md:mb-12 md:text-8xl">Meet the charms</H>
        <div className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 md:gap-x-5 md:gap-y-12">{charms.map((p) => <ProductCard key={p.id} item={p} />)}</div>
      </section>
    </>
  );
}
