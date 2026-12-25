import Link from "next/link";
import { inStock, type CatalogItem } from "@/lib/catalog";
import { dateTime, rs, saleNote } from "@/lib/format";
import type { Drop } from "@/lib/types";
import { Countdown } from "../store/countdown";
import { NewsletterForm } from "../store/newsletter-form";
import { Photo } from "../ui/photo";

export function DropFeature({ drop, item, heading: H = "h2", saleName }: { drop: Drop; item: CatalogItem; heading?: "h1" | "h2"; saleName?: string }) {
  return (
    <section aria-label={item.locked ? `Next drop: ${drop.name}` : `Out now: ${drop.name}`} className="relative isolate overflow-hidden bg-cocoa text-white">
      <div className="wrap grid items-center gap-6 py-14 md:grid-cols-2 md:py-20">
        <Link href={`/product/${item.slug}`} aria-label={`See ${item.name}`} className="relative mx-auto block aspect-square w-full max-w-[38rem]">
          <span className="absolute inset-[8%] rounded-full bg-lime" />
          <Photo src={item.colours[0].photo} alt={`${item.name} in ${item.colours[0].name}`} preload={H === "h1"} sizes="(min-width: 768px) 45vw, 90vw" pad="p-[6%]" className="transition-transform duration-700 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:-rotate-6" />
        </Link>
        <div>
          <H className="display text-7xl md:text-9xl">{drop.name}</H>
          <p className="mt-5 max-w-md text-lg">{drop.blurb}</p>
          <p className="mt-2 font-semibold">{item.name}, {rs(item.price)}{item.compareAt ? <> <s className="font-normal">{rs(item.compareAt)}</s></> : null}.{saleNote(item) ? ` ${saleNote(item, saleName)}.` : ""}{item.locked ? ` ${dateTime(drop.startsAt)}.` : ""}</p>
          {item.locked ? (
            <>
              <Countdown to={drop.startsAt} className="mt-8 max-w-lg text-lime" />
              <div className="mt-9"><NewsletterForm source={`drop: ${drop.name}`.slice(0, 40)} label="Wake me up" dark /></div>
            </>
          ) : (
            <>
              <p className="display mt-8 text-6xl text-lime md:text-8xl">{inStock(item) ? "Out now" : "All gone"}</p>
              <Link href={`/product/${item.slug}`} className="btn mt-9 bg-lime text-choc">{inStock(item) ? `Shop ${item.name}` : `See ${item.name}`}</Link>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
