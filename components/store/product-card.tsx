"use client";

import { Heart, Plus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { inStock, type CatalogItem } from "@/lib/catalog";
import { dateTime, rs, saleNote } from "@/lib/format";
import { Photo } from "../ui/photo";
import { useShop } from "./shop-provider";

export function ProductCard({ item, big = false, eager = false }: { item: CatalogItem; big?: boolean; eager?: boolean }) {
  const { add, wishlist, toggleWish } = useShop();
  const [i, setI] = useState(() => Math.max(0, item.colours.findIndex((c) => c.stock > 0)));
  const colour = item.colours[i];
  const saved = wishlist.includes(item.id);
  const buyable = !item.locked && colour.stock > 0;
  const note = item.locked ? `Drops ${dateTime(item.opensAt!)}` : !inStock(item) ? "Sold out" : colour.stock === 0 ? `${colour.name} is sold out` : colour.stock <= 3 ? `Only ${colour.stock} left` : saleNote(item);
  return (
    <article className="group flex h-full flex-col">
      <div className={`relative overflow-hidden rounded-3xl bg-milk transition-colors duration-500 group-focus-within:bg-lime hover:bg-lime ${big ? "aspect-square lg:aspect-auto lg:flex-1" : "aspect-square"}`}>
        <Link href={`/product/${item.slug}?colour=${colour.id}`} className="absolute inset-0 outline-offset-[-6px]" aria-label={`${item.name} in ${colour.name}`}>
          <Photo src={colour.photo} alt="" preload={eager} sizes={big ? "(min-width: 1024px) 50vw, 100vw" : "(min-width: 1024px) 25vw, 50vw"} className="origin-top transition-transform duration-600 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:-rotate-6 group-hover:scale-105" />
        </Link>
        {note ? <p className="pointer-events-none absolute top-3 left-3 rounded-full bg-white px-3 py-1.5 text-xs font-semibold md:top-4 md:left-4">{note}</p> : null}
        <button aria-label={saved ? `Remove ${item.name} from wishlist` : `Save ${item.name}`} aria-pressed={saved} onClick={() => toggleWish(item.id)} className="absolute right-1.5 bottom-1.5 grid size-11 place-items-center md:right-2.5 md:bottom-2.5"><Heart size={20} fill={saved ? "currentColor" : "none"} /></button>
        {buyable ? <button aria-label={`Add ${item.name} in ${colour.name} to cart`} onClick={() => add([{ p: item.id, c: colour.id }])} className="absolute bottom-2 left-2 grid size-11 place-items-center rounded-full bg-choc text-white transition-transform active:scale-90 md:bottom-3 md:left-3"><Plus size={20} /></button> : null}
      </div>
      <div className="mt-3 flex items-start justify-between gap-2">
        <div>
          <h3 className={big ? "display text-3xl" : "font-semibold"}><Link href={`/product/${item.slug}?colour=${colour.id}`}>{item.name}</Link></h3>
          {big ? <p className="mt-1">{item.tagline}</p> : null}
        </div>
        <p className="text-right font-semibold whitespace-nowrap">{rs(item.price)}{item.compareAt ? <s className="block text-sm font-normal">{rs(item.compareAt)}</s> : null}</p>
      </div>
      {item.colours.length > 1 ? (
        <div className="-ml-2.5 flex">
          {item.colours.map((c, n) => (
            <button key={c.id} aria-label={`${item.name} in ${c.name}`} aria-pressed={n === i} onClick={() => setI(n)} className="grid h-11 w-9 place-items-center">
              <span className={`size-5 rounded-full ring-offset-2 transition-shadow ${n === i ? "ring-2 ring-choc" : "ring-1 ring-choc/30"}`} style={{ background: c.hex }} />
            </button>
          ))}
        </div>
      ) : null}
    </article>
  );
}
