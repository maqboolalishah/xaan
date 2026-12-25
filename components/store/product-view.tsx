"use client";

import { Check, Heart } from "lucide-react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import type { CatalogItem } from "@/lib/catalog";
import { dateTime, isCutout, rs, saleNote } from "@/lib/format";
import type { Drop, Product } from "@/lib/types";
import { Photo } from "../ui/photo";
import { Countdown } from "./countdown";
import { NewsletterForm } from "./newsletter-form";
import { useShop } from "./shop-provider";
import { WhatsAppOrder } from "./whatsapp-order";

// Pale colours sit on cocoa, dark ones on lime, so the bag always pops.
function stageFor(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const light = (r * 299 + g * 587 + b * 114) / 1000;
  return light > 215 ? "bg-cocoa" : light > 150 ? "bg-choc" : "bg-lime";
}

export function ProductView({ product: p, start, drop, delivery, pay, returns, charms, saleName }: { product: Product; start: string; drop: Drop | null; delivery: string; pay: string; returns: string; charms: CatalogItem[]; saleName?: string }) {
  const { add, wishlist, toggleWish } = useShop();
  const [id, setId] = useState(start);
  const [shot, setShot] = useState(0);
  const [extras, setExtras] = useState<string[]>([]);
  const colour = p.colours.find((c) => c.id === id) ?? p.colours[0];
  const photo = colour.photos[shot] ?? colour.photos[0];
  const saved = wishlist.includes(p.id);
  const picked = charms.filter((c) => extras.includes(c.id));
  const total = p.price + picked.reduce((n, c) => n + c.price, 0);
  const soldOut = colour.stock === 0;
  const charm = p.category === "charm";
  const pick = (c: string) => {
    setId(c);
    setShot(0);
    window.history.replaceState(null, "", `?colour=${c}`); // shareable, without a page load
  };
  const buy = () => {
    add([{ p: p.id, c: colour.id }, ...picked.map((c) => ({ p: c.id, c: c.colours[0].id }))]);
    setExtras([]);
  };
  const buyLabel = soldOut ? `Sold out in ${colour.name}` : `Add to cart, ${rs(total)}`;

  return (
    <MotionConfig reducedMotion="user">
      <div className="grid lg:grid-cols-[1.25fr_1fr]">
        <div className={`relative overflow-hidden transition-colors duration-700 lg:sticky lg:top-20 lg:h-[calc(100svh-5rem)] ${isCutout(photo ?? "") ? stageFor(colour.hex) : "bg-milk"}`}>
          <div className="relative aspect-square lg:aspect-auto lg:h-full">
            <AnimatePresence initial={false}>
              <motion.div key={photo} className="absolute inset-0" initial={{ x: "70%", rotate: 14, opacity: 0 }} animate={{ x: 0, rotate: 0, opacity: 1 }} exit={{ x: "-70%", rotate: -14, opacity: 0 }} transition={{ type: "spring", stiffness: 110, damping: 18 }}>
                <Photo src={photo} alt={`${p.name} in ${colour.name}`} sizes="(min-width: 1024px) 56vw, 100vw" preload pad={colour.photos.length > 1 ? "px-[9%] pt-[6%] pb-[19%] lg:pt-[5%] lg:pb-28" : "p-[9%]"} />
              </motion.div>
            </AnimatePresence>
          </div>
          {colour.photos.length > 1 ? (
            <ul className="absolute inset-x-4 bottom-4 flex gap-1.5 md:gap-2">
              {colour.photos.map((src, i) => <li key={src} className="max-w-16 flex-1"><button aria-label={`Photo ${i + 1}`} aria-pressed={i === shot} onClick={() => setShot(i)} className={`relative block aspect-square w-full overflow-hidden rounded-xl bg-white ${i === shot ? "ring-3 ring-choc" : ""}`}><Photo src={src} alt="" sizes="64px" pad="p-1" /></button></li>)}
            </ul>
          ) : null}
        </div>

        <div className="px-4 pt-8 pb-10 md:px-10 lg:px-14 lg:pt-14">
          <div className="flex items-start justify-between gap-4">
            <h1 className="display text-6xl md:text-8xl">{p.name}</h1>
            <button aria-label={saved ? "Remove from wishlist" : "Save to wishlist"} aria-pressed={saved} onClick={() => toggleWish(p.id)} className="grid size-12 shrink-0 place-items-center rounded-full bg-milk transition-transform active:scale-90"><Heart size={21} fill={saved ? "currentColor" : "none"} /></button>
          </div>
          <p className="mt-3 text-xl">{p.tagline}</p>
          <p className="display mt-6 text-4xl">{rs(p.price)} {p.compareAt ? <s className="ml-2 font-sans text-lg font-normal tracking-normal">{rs(p.compareAt)}</s> : null}</p>
          {saleNote(p) ? <p className="mt-3 w-fit rounded-full bg-lime px-4 py-1.5 text-[15px] font-semibold">{saleNote(p, saleName)}</p> : null}

          {p.colours.length > 1 ? (
            <fieldset className="mt-7">
              <legend className="text-[15px]">Colour: <b>{colour.name}</b></legend>
              <div className="mt-2 -ml-1 flex flex-wrap gap-1">
                {p.colours.map((c) => (
                  <button key={c.id} aria-label={`${c.name}${c.stock ? "" : ", sold out"}`} aria-pressed={c.id === colour.id} onClick={() => pick(c.id)} className="relative grid size-14 place-items-center">
                    <span className={`size-10 rounded-full ring-offset-3 transition-shadow ${c.id === colour.id ? "ring-2 ring-choc" : "ring-1 ring-choc/30"} ${c.stock ? "" : "opacity-40"}`} style={{ background: c.hex }} />
                    {c.stock ? null : <span aria-hidden="true" className="absolute h-0.5 w-11 -rotate-45 bg-choc" />}
                  </button>
                ))}
              </div>
            </fieldset>
          ) : null}

          {drop ? (
            <div className="mt-8 rounded-3xl bg-choc p-6 text-white md:p-8">
              <p className="font-semibold">Drops {dateTime(drop.startsAt)}</p>
              <Countdown to={drop.startsAt} className="mt-4 text-lime [&_.display]:text-5xl" />
              <div className="mt-6"><NewsletterForm source={`drop: ${drop.name}`.slice(0, 40)} label="Wake me up" dark /></div>
            </div>
          ) : (
            <>
              {charms.length ? (
                <fieldset className="mt-6">
                  <legend className="text-[15px]">Clip on a charm</legend>
                  <div className="mt-2 flex gap-2">
                    {charms.map((c) => { const on = extras.includes(c.id); return (
                      <div key={c.id} className="text-center"><button aria-pressed={on} aria-label={`${c.name}, ${rs(c.price)}`} title={c.name} onClick={() => setExtras((x) => (on ? x.filter((y) => y !== c.id) : [...x, c.id]))} className={`relative size-16 rounded-2xl transition-colors active:scale-95 ${on ? "bg-choc" : "bg-milk hover:bg-lime"}`}>
                        <Photo src={c.colours[0].photo} alt="" sizes="64px" pad="p-2.5" />
                        {on ? <span className="absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full bg-lime ring-2 ring-white"><Check size={12} strokeWidth={3} /></span> : null}
                      </button><span aria-hidden="true" className="mt-0.5 block text-[13px]">{rs(c.price)}</span></div>
                    ); })}
                  </div>
                </fieldset>
              ) : null}
              <button onClick={buy} disabled={soldOut} className="btn mt-7 h-16 w-full bg-choc text-lg text-white hover:bg-cocoa">{buyLabel}</button>
              {soldOut ? null : <WhatsAppOrder className="mt-3 bg-milk hover:bg-lime" lines={[{ name: p.name, colour: charm ? undefined : colour.name, price: p.price, qty: 1 }, ...picked.map((c) => ({ name: c.name, price: c.price, qty: 1 }))]} />}
              {!soldOut && colour.stock <= 5 ? <p className="mt-3 text-center text-[15px] font-semibold">Only {colour.stock} left in {colour.name}.</p> : null}
            </>
          )}

          <p className="mt-9 max-w-[60ch] text-[17px] leading-relaxed">{p.description}</p>
          <dl className="mt-7 grid grid-cols-2 gap-x-6 gap-y-5 text-[15px] sm:grid-cols-3">
            {p.size ? <div><dt>Size</dt><dd className="font-semibold">{p.size}</dd></div> : null}
            {p.litres ? <div><dt>Holds</dt><dd className="font-semibold">{p.litres} litres</dd></div> : null}
            {p.litres ? <div><dt>Laptop</dt><dd className="font-semibold">{p.fitsLaptop ? "Fits, up to 14 inch" : "Too small for one"}</dd></div> : null}
            {charm ? null : <div><dt>Made in</dt><dd className="font-semibold">Pakistan</dd></div>}
          </dl>
          <div className="mt-8 divide-y divide-choc/20 border-y border-choc/20">
            {([["What you get", p.details], ["Delivery and payment", [delivery, pay && `${pay}.`]], ["Returns", [returns]]] as const).map(([title, rows]) => rows.some(Boolean) ? (
              <details key={title} open={title === "What you get"} className="group py-1">
                <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between font-semibold">{title}<span aria-hidden="true" className="text-2xl font-normal transition-transform duration-300 group-open:rotate-45">+</span></summary>
                <ul className="pb-4 text-[15px] leading-relaxed">{rows.filter(Boolean).map((r) => <li key={r as string}>{r}</li>)}</ul>
              </details>
            ) : null)}
          </div>
          {returns ? <Link href="/shipping-returns" className="mt-4 inline-block py-2 text-[15px] underline underline-offset-4">All the delivery details</Link> : null}
        </div>
      </div>
      {!drop && !soldOut ? (
        <div className="sticky bottom-0 z-30 bg-white p-3 shadow-[0_-12px_24px_-16px_rgb(42_22_16/0.4)] lg:hidden"><button onClick={buy} className="btn w-full bg-lime">{buyLabel}</button></div>
      ) : null}
    </MotionConfig>
  );
}
