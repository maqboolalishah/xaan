import Link from "next/link";
import { SwipeHero } from "@/components/heroes/swipe-hero";
import { CharmBar } from "@/components/home/charm-bar";
import { DropFeature } from "@/components/home/drop-feature";
import { Look } from "@/components/home/look";
import { FilmFeature } from "@/components/home/film-feature";
import { Moods } from "@/components/home/moods";
import { PackIt } from "@/components/home/pack-it";
import { NewsletterForm } from "@/components/store/newsletter-form";
import { BagGrid } from "@/components/store/bag-grid";
import { charmBag, inStock } from "@/lib/catalog";
import { featuredDrop } from "@/lib/drops";
import { rs } from "@/lib/format";
import { LOOKS } from "@/lib/looks";
import { getShop } from "@/lib/store-data";

export default async function Home() {
  const { catalog, drops, settings: s } = await getShop();
  const bags = catalog.filter((p) => p.category !== "charm" && !p.locked);
  const hero = bags.find((p) => p.id === s.heroProductId) ?? bags[0];
  const fresh = bags.filter(inStock).slice(0, 5);
  const drop = featuredDrop(drops, catalog);
  const clipOn = charmBag(catalog);
  const facts = [
    ["Pay at the door", s.codEnabled ? "Cash on delivery, all over Pakistan." : "Bank transfer, confirmed by hand."],
    [`Here in ${s.deliveryDays}`, s.freeShippingOver ? `Delivery is ${rs(s.shippingFee)}, or free over ${rs(s.freeShippingOver)}.` : `Delivery is ${rs(s.shippingFee)}.`],
    ...(s.returnDays ? [[`${s.returnDays} days to change your mind`, "Unused, with tags. No long emails."]] : []),
  ];
  const inFilm = catalog.find((p) => p.id === "night" && !p.locked); // the bag worn in the reel

  return (
    <>
      {hero ? <SwipeHero item={hero} line={s.heroLine} saleName={s.saleName} volume={drops.find((d) => d.startsAt === hero.opensAt)?.name} /> : null}

      {s.announcement ? <p className="bg-lime px-4 py-3.5 text-center text-[15px] font-semibold">{s.announcement}</p> : null}

      {fresh.length ? (
        <section aria-labelledby="fresh" className="wrap py-16 md:py-24">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4 md:mb-12">
            <h2 id="fresh" className="display text-6xl md:text-8xl">Fresh out the box</h2>
            <Link href="/shop" className="btn bg-choc text-white">All bags</Link>
          </div>
          <BagGrid bags={fresh} />
        </section>
      ) : null}

      {inFilm ? <FilmFeature item={inFilm} /> : null}
      <PackIt />
      <Moods />
      {clipOn ? <CharmBar bag={clipOn} /> : null}

      <section aria-labelledby="looks" className="wrap overflow-hidden py-16 md:py-24">
        <h2 id="looks" className="display text-6xl md:text-8xl">Seen outside</h2>
        <div className="mt-8 grid gap-4 md:mt-12 md:grid-cols-[1.35fr_1fr_1fr] md:items-start md:gap-5">
          <Look look={LOOKS[0]} catalog={catalog} sizes="(min-width: 768px) 40vw, 100vw" />
          <Look look={LOOKS[1]} catalog={catalog} sizes="(min-width: 768px) 30vw, 100vw" className="aspect-[3/4] md:mt-24" />
          <Look look={LOOKS[2]} catalog={catalog} sizes="(min-width: 768px) 30vw, 100vw" />
        </div>
        <Link href="/lookbook" className="btn mt-8 bg-choc text-white">Open the lookbook</Link>
      </section>

      {drop ? <DropFeature {...drop} saleName={s.saleName} /> : null}

      <section aria-label="Delivery and returns" className="wrap grid gap-8 py-16 md:grid-cols-3 md:py-20">
        {facts.map(([t, d]) => <div key={t}><h2 className="display text-4xl">{t}</h2><p className="mt-3 max-w-xs">{d}</p></div>)}
      </section>

      <section aria-labelledby="list" className="bg-lime">
        <div className="wrap grid items-end gap-8 py-16 md:grid-cols-2 md:py-24">
          <h2 id="list" className="display text-6xl md:text-8xl">Get in before the group chat does.</h2>
          <div><p className="mb-5 max-w-md text-lg">New drops and restocks, straight to your inbox. We only write when there&apos;s a bag involved.</p><NewsletterForm /></div>
        </div>
      </section>
    </>
  );
}
