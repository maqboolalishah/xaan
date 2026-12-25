import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/store/product-card";
import { ProductView } from "@/components/store/product-view";
import { dropOf } from "@/lib/drops";
import { rs } from "@/lib/format";
import { getShop } from "@/lib/store-data";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ colour?: string | string[] }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = (await getShop()).products.find((x) => x.slug === slug);
  if (!p) return {};
  return { title: p.name, description: p.tagline || p.description.slice(0, 150), alternates: { canonical: `/product/${slug}` }, openGraph: { title: p.name, description: p.tagline, images: p.colours[0]?.photos.slice(0, 1) } };
}

export default async function ProductPage({ params, searchParams }: Props) {
  const [{ slug }, { colour }] = await Promise.all([params, searchParams]);
  const { products, catalog, drops, settings: s } = await getShop();
  const product = products.find((p) => p.slug === slug);
  const item = catalog.find((p) => p.slug === slug);
  if (!product || !item) notFound();

  const charm = product.category === "charm";
  const more = catalog.filter((p) => p.id !== product.id && !p.locked && (p.category === "charm") === charm)
    .sort((a, b) => b.moods.filter((m) => product.moods.includes(m)).length - a.moods.filter((m) => product.moods.includes(m)).length).slice(0, 4);
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "";
  const ld = {
    "@context": "https://schema.org", "@type": "Product", name: product.name, description: product.description, brand: { "@type": "Brand", name: "XAAN" }, image: product.colours.flatMap((c) => c.photos).map((p) => site + p),
    offers: { "@type": "Offer", price: product.price, priceCurrency: "PKR", url: `${site}/product/${slug}`, availability: `https://schema.org/${item.locked ? "PreOrder" : product.colours.some((c) => c.stock > 0) ? "InStock" : "OutOfStock"}` },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <ProductView
        key={product.id}
        product={product}
        saleName={s.saleName}
        start={product.colours.find((c) => c.id === colour)?.id ?? product.colours.find((c) => c.stock > 0)?.id ?? product.colours[0].id}
        drop={item.locked ? dropOf(product, drops) : null}
        delivery={`${rs(s.shippingFee)}${s.freeShippingOver ? `, or free over ${rs(s.freeShippingOver)}` : ""}. Arrives in ${s.deliveryDays}.`}
        pay={[s.codEnabled && "Cash on delivery", s.bankDetails && "Bank transfer"].filter(Boolean).join(" or ")}
        returns={s.returnDays ? `Send it back within ${s.returnDays} days if it's unused, with tags.` : ""}
        charms={charm ? [] : catalog.filter((c) => c.category === "charm" && c.colours[0].stock > 0).slice(0, 4)}
      />
      {more.length ? (
        <section aria-labelledby="more" className="wrap py-16 md:py-24">
          <h2 id="more" className="display mb-8 text-5xl md:text-7xl">{charm ? "They travel in packs" : "Same energy"}</h2>
          <div className="grid grid-cols-2 gap-x-3 gap-y-8 md:gap-x-5 lg:grid-cols-4">{more.map((p) => <ProductCard key={p.id} item={p} />)}</div>
        </section>
      ) : null}
    </>
  );
}
