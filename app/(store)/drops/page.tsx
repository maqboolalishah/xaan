import type { Metadata } from "next";
import { DropFeature } from "@/components/home/drop-feature";
import { NewsletterForm } from "@/components/store/newsletter-form";
import { ProductCard } from "@/components/store/product-card";
import { featuredDrop } from "@/lib/drops";
import { getShop } from "@/lib/store-data";

export const metadata: Metadata = { title: "New drops", description: "What's dropping next at XAAN, and what just landed.", alternates: { canonical: "/drops" } };

export default async function Drops() {
  const { products, catalog, drops, settings } = await getShop();
  const inDrop = (id: string) => catalog.filter((c) => products.find((p) => p.id === c.id)?.dropId === id);
  const next = drops.map((drop) => ({ drop, items: inDrop(drop.id).filter((p) => p.locked) })).filter((d) => d.items.length);
  const out = next.length ? null : featuredDrop(drops, catalog); // nothing coming up: show what is out
  const landed = catalog.filter((p) => p.category !== "charm" && !p.locked && p.id !== out?.item.id).slice(0, 6);
  const H = out ? "h2" : "h1";
  return (
    <>
      {next.map(({ drop, items }, i) => (
        <div key={drop.id}>
          <DropFeature saleName={settings.saleName} drop={drop} item={items[0]} heading={i === 0 ? "h1" : "h2"} />
          {items.length > 1 ? <div className="wrap grid grid-cols-2 gap-x-3 gap-y-8 py-12 md:gap-x-5 lg:grid-cols-4">{items.slice(1).map((p) => <ProductCard key={p.id} item={p} />)}</div> : null}
        </div>
      ))}
      {out ? <DropFeature saleName={settings.saleName} {...out} heading="h1" /> : null}
      {!next.length ? (
        <section className="bg-lime"><div className="wrap py-16 md:py-24"><H className="display text-7xl md:text-9xl">Next drop? Shh.</H><p className="mt-4 mb-8 text-lg">Leave your email and you&apos;ll know before anyone else.</p><NewsletterForm source="drops" /></div></section>
      ) : null}
      {landed.length ? <section aria-labelledby="landed" className="wrap py-16 md:py-24">
        <h2 id="landed" className="display mb-8 text-6xl md:mb-12 md:text-8xl">Just landed</h2>
        <div className="grid grid-cols-2 gap-x-3 gap-y-8 md:gap-x-5 md:gap-y-12 lg:grid-cols-3">{landed.map((p) => <ProductCard key={p.id} item={p} />)}</div>
      </section> : null}
    </>
  );
}
