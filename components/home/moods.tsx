"use client";

import Link from "next/link";
import { useState } from "react";
import { useShop } from "../store/shop-provider";
import { Photo } from "../ui/photo";
import { MoodScene } from "./mood-scene";
import { MOODS } from "@/lib/types";

const skin = ["bg-lime text-choc", "bg-choc text-white", "bg-milk text-choc", "bg-cocoa text-white"];
// Which look each panel would rather show, so the bag stands out from the panel.
const prefer = [["chocolate", "original"], ["lime", "milk"], ["original", "chocolate"], ["milk", "lime"]];

export function Moods() {
  const { catalog } = useShop();
  const [open, setOpen] = useState(0);
  const used = new Set<string>();
  const panels = MOODS.flatMap((mood, i) => {
    const bags = catalog.filter((p) => p.moods.includes(mood.id) && !p.locked);
    const bag = bags.find((p) => !used.has(p.id)) ?? bags[0];
    if (!bag) return [];
    used.add(bag.id);
    return [{ mood, i, colour: prefer[i].map((id) => bag.colours.find((c) => c.id === id)).find(Boolean) ?? bag.colours[0] }];
  });
  if (!panels.length) return null;
  return (
    <>
    <MoodScene panels={panels.map(({ mood, colour }) => ({ mood, photo: colour.photo, dark: parseInt(colour.hex.slice(1, 3), 16) < 60 }))} />
    <section aria-label="Shop by mood" className="flex flex-col scene:hidden md:h-[min(46rem,88svh)] md:flex-row">
      {panels.map(({ mood, i, colour }, n) => (
        <Link
          key={mood.id}
          href={`/shop?mood=${mood.id}`}
          onPointerEnter={() => setOpen(n)}
          onFocus={() => setOpen(n)}
          className={`group relative flex h-64 min-w-0 flex-col justify-between overflow-hidden p-5 outline-offset-[-8px] transition-[flex-grow] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] md:h-auto md:basis-0 md:p-8 ${skin[i]} ${n === open ? "md:grow-[2.6]" : "md:grow"}`}
        >
          <h2 className="display relative z-10 max-w-[45%] text-5xl md:max-w-none md:text-[clamp(2.5rem,4.6vw,5rem)]">{mood.name}</h2>
          <div className="absolute -right-6 bottom-0 h-full w-[62%] md:right-auto md:bottom-[12%] md:left-1/2 md:h-[58%] md:w-[min(34vw,32rem)] md:-translate-x-1/2">
            {/* A near-black bag needs a light behind it on the dark panel. */}
            {i === 1 && parseInt(colour.hex.slice(1, 3), 16) < 60 ? <span className={`absolute top-1/2 left-1/2 aspect-square h-[78%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-lime transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${n === open ? "md:scale-100" : "md:scale-[0.52]"}`} /> : null}
            <Photo src={colour.photo} alt="" sizes="(min-width: 768px) 34vw, 60vw" pad="p-4" className={`transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${n === open ? "md:scale-100" : "md:scale-[0.52]"} group-active:scale-95`} />
          </div>
          <p className={`relative z-10 max-w-[48%] text-[15px] transition-opacity duration-500 md:max-w-none md:text-lg md:whitespace-nowrap ${n === open ? "md:opacity-100 md:delay-200" : "md:opacity-0"}`}>{mood.line}</p>
        </Link>
      ))}
    </section>
    </>
  );
}
