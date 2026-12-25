"use client";

import { Check, X } from "lucide-react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { rs } from "@/lib/format";
import { useShop } from "../store/shop-provider";

// Litres are rough on purpose: good enough to pick a bag by.
const THINGS = [
  { id: "phone", name: "Phone", l: 0.2, h: 150, w: 72 },
  { id: "laptop", name: "Laptop", l: 3, h: 180, w: 255, laptop: true },
  { id: "hoodie", name: "Hoodie", l: 5, h: 190, w: 205 },
  { id: "bottle", name: "Bottle", l: 1, h: 185, w: 76 },
  { id: "headphones", name: "Headphones", l: 2, h: 160, w: 172 },
  { id: "book", name: "Book", l: 1, h: 165, w: 130 },
  { id: "snacks", name: "Snacks", l: 1.5, h: 160, w: 116 },
  { id: "lipstick", name: "Lipstick", l: 0.1, h: 120, w: 48 },
];

export function PackIt() {
  const { catalog } = useShop();
  const [packed, setPacked] = useState<string[]>(["phone", "bottle", "headphones"]);
  const bags = catalog.filter((p) => p.litres > 0 && !p.locked).sort((a, b) => a.litres - b.litres);
  const stuff = THINGS.filter((t) => packed.includes(t.id));
  const load = stuff.reduce((n, t) => n + t.l, 0);
  const laptop = stuff.some((t) => t.laptop);
  const fits = (p: (typeof bags)[number]) => p.litres >= load && (p.fitsLaptop || !laptop);
  const pick = bags.find(fits) ?? bags.at(-1);
  if (!pick) return null;
  const gap = Math.min(4, (560 - stuff.reduce((n, t) => n + t.w, 0)) / (2 * Math.max(1, stuff.length))); // overlap once it gets crowded
  const colour = pick.colours.find((c) => c.stock > 0) ?? pick.colours[0];

  return (
    <MotionConfig reducedMotion="user">
      <section aria-labelledby="pack-title" className="overflow-hidden bg-milk py-16 md:py-24">
        <div className="wrap grid items-center gap-10 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
          <div>
            <h2 id="pack-title" className="display text-6xl md:text-8xl">What are you lugging around?</h2>
            <p className="mt-4 max-w-md text-lg">Tap everything you carry. {bags.length > 1 ? "We'll find the smallest bag that takes it." : `See if ${pick.name} takes it all.`}</p>
            <ul className="mt-8 grid grid-cols-4 gap-2 md:gap-3">
              {THINGS.map((t) => {
                const on = packed.includes(t.id);
                return (
                  <li key={t.id}>
                    <button aria-pressed={on} onClick={() => setPacked((p) => (on ? p.filter((x) => x !== t.id) : [...p, t.id]))} className={`flex w-full flex-col items-center gap-2 rounded-2xl p-2 pt-3 text-xs font-semibold transition-colors duration-300 active:scale-95 md:p-3 md:text-sm ${on ? "bg-choc text-white" : "bg-white hover:bg-lime"}`}>
                      <Image src={`/items/${t.id}.webp`} alt="" width={96} height={96} className="h-12 w-full object-contain md:h-16" />
                      {t.name}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <div>
            <div className="relative mx-auto h-[25rem] max-w-xl md:h-[34rem]">
              <div className="absolute inset-x-0 bottom-[53%] flex items-end justify-center [--u:0.62px] md:[--u:0.95px]">
                <AnimatePresence mode="popLayout">
                  {stuff.map((t, i) => (
                    <motion.div key={t.id} layout initial={{ y: -260, rotate: 25, opacity: 0 }} animate={{ y: 0, rotate: (i % 2 ? 1 : -1) * (5 + i * 2), opacity: 1 }} exit={{ y: -200, opacity: 0 }} transition={{ type: "spring", stiffness: 140, damping: 15 }} className="relative shrink-0" style={{ width: `calc(var(--u) * ${t.w})`, height: `calc(var(--u) * ${t.h + 60})`, marginInline: `calc(var(--u) * ${gap})` }}>
                      <Image src={`/items/${t.id}.webp`} alt="" fill sizes="240px" className="object-contain object-top" />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div key={pick.id} initial={{ y: 80, scale: 0.8, opacity: 0 }} animate={{ y: 0, scale: 1, opacity: 1 }} exit={{ scale: 0.8, opacity: 0 }} transition={{ type: "spring", stiffness: 160, damping: 18 }} className="absolute inset-x-0 bottom-0 h-[62%]">
                  <Image src={colour.photo} alt={`${pick.name} in ${colour.name}`} fill sizes="(min-width: 1024px) 40vw, 90vw" className="object-contain object-bottom" />
                </motion.div>
              </AnimatePresence>
            </div>
            <div className="mx-auto mt-6 flex max-w-xl flex-wrap items-center justify-between gap-4">
              <p aria-live="polite"><span className="display block text-4xl">{!stuff.length ? "Travelling light?" : fits(pick) ? `Get ${pick.name}` : "That's a suitcase"}</span>{fits(pick) ? `${rs(pick.price)}. Room for ${pick.litres} litres.` : `Even ${pick.name} can't take all that.`}</p>
              <Link href={`/product/${pick.slug}?colour=${colour.id}`} className="btn bg-lime">See {pick.name}</Link>
            </div>
            {bags.length > 1 ? <ul className="mx-auto mt-5 flex max-w-xl flex-wrap gap-x-5 gap-y-2 text-sm">
              {bags.map((b) => <li key={b.id} className={`flex items-center gap-1.5 ${fits(b) ? "font-semibold" : "line-through"}`}>{fits(b) ? <Check size={15} aria-label="Fits" /> : <X size={15} aria-label="Too small" />}{b.name}</li>)}
            </ul> : null}
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
