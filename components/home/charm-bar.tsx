"use client";

import { motion, MotionConfig, useMotionValue, useSpring, useTransform, useVelocity, type MotionValue, type PanInfo } from "motion/react";
import Image from "next/image";
import { useRef, useState } from "react";
import { inStock, type CatalogItem } from "@/lib/catalog";
import { rs } from "@/lib/format";
import { useShop } from "../store/shop-provider";
import { ToteShape } from "../wordmark";

// Where a charm can clip on, as a share of the photo's width and height. One entry per bag photo.
const SATCHEL = { shape: "aspect-[841/703] w-[min(78vw,30rem)] wide:w-[min(38vw,58svh)]", hooks: [
  { x: 0.2, y: 0.64 },
  { x: 0.755, y: 0.64 },
  { x: 0.48, y: 0.5 },
  { x: 0.045, y: 0.2 },
  { x: 0.945, y: 0.2 },
] };
const FITS: Record<string, typeof SATCHEL> = {
  "the-night-pack": { shape: "aspect-[1400/1707] w-[min(68vw,25rem)] wide:w-[min(34vw,49svh)]", hooks: [
    { x: 0.557, y: 0.59 },
    { x: 0.2, y: 0.5 },
    { x: 0.86, y: 0.5 },
    { x: 0.33, y: 0.22 },
    { x: 0.06, y: 0.82 },
  ] },
};

function CharmButton({ charm, k, sway, on, onTap, onDrop }: { charm: CatalogItem; k: number; sway: MotionValue<number>; on: boolean; onTap: () => void; onDrop: (p: PanInfo["point"]) => void }) {
  const rotate = useSpring(sway, { stiffness: k, damping: 5, mass: 1.2 });
  return (
    <motion.button
      layoutId={charm.id}
      drag
      dragSnapToOrigin
      dragMomentum={false}
      whileDrag={{ scale: 1.15, zIndex: 50 }}
      onDragEnd={(e, i) => onDrop({ x: i.point.x - window.scrollX, y: i.point.y - window.scrollY })}
      onTap={onTap}
      aria-pressed={on}
      aria-label={on ? `Take off ${charm.name}` : `Clip on ${charm.name}`}
      transition={{ type: "spring", stiffness: 260, damping: 24 }}
      className="relative block w-16 cursor-grab touch-none active:cursor-grabbing wide:w-[5.25rem]"
    >
      <motion.span style={{ rotate }} className="block origin-top">
        <span className="mx-auto block size-3.5 rounded-full border-[3px] border-[#d9b65c] shadow-sm" />
        <span className="mx-auto -mt-px block h-5 w-[5px] wide:h-7" style={{ backgroundImage: "radial-gradient(circle at 40% 35%, #fff6cf 0 18%, #d9b65c 45%, #7d5a1c 72%, transparent 76%)", backgroundSize: "5px 5px" }} />
        <Image src={charm.colours[0].photo} alt="" width={168} height={168} draggable={false} className="-mt-1 aspect-square w-full object-contain object-top drop-shadow-[0_6px_6px_rgb(42_22_16/0.35)] select-none" />
      </motion.span>
    </motion.button>
  );
}

// Drag charms onto a bag, or tap to clip them on.
export function CharmBar({ bag, heading: H = "h2" }: { bag: CatalogItem; heading?: "h1" | "h2" }) {
  const { catalog, add } = useShop();
  const charms = catalog.filter((c) => c.category === "charm" && inStock(c)).slice(0, 6);
  const colours = bag.colours.filter((c) => c.stock > 0);
  const { shape, hooks } = FITS[bag.slug] ?? SATCHEL;
  const [placed, setPlaced] = useState<Record<string, number>>(() => Object.fromEntries(charms.slice(0, 2).map((c, i) => [c.id, i])));
  const [colour, setColour] = useState(colours[0]?.id);
  const stage = useRef<HTMLDivElement>(null);

  // Charms swing with the speed of the pointer.
  const x = useMotionValue(0);
  const sway = useTransform(useVelocity(x), [-1800, 0, 1800], [28, 0, -28]);

  const on = charms.filter((c) => placed[c.id] !== undefined);
  const count = on.length;
  const total = bag.price + on.reduce((n, c) => n + c.price, 0);
  const buy = () => add([{ p: bag.id, c: colour }, ...on.map((c) => ({ p: c.id, c: c.colours[0].id }))]);
  const free = hooks.findIndex((_, i) => !Object.values(placed).includes(i));

  function clip(id: string, hook: number) {
    setPlaced((p) => {
      const next = Object.fromEntries(Object.entries(p).filter(([k, h]) => k !== id && h !== hook));
      return hook < 0 ? next : { ...next, [id]: hook };
    });
  }
  function drop(id: string, pt: { x: number; y: number }) {
    const r = stage.current!.getBoundingClientRect();
    const near = hooks
      .map((h, i) => ({ i, d: Math.hypot(r.left + h.x * r.width - pt.x, r.top + h.y * r.height - pt.y) }))
      .sort((a, b) => a.d - b.d)[0];
    const overBag = pt.x > r.left && pt.x < r.right && pt.y > r.top && pt.y < r.bottom + 60;
    clip(id, overBag || near.d < 110 ? near.i : -1);
  }
  if (!colours.length || !charms.length) return null;
  const button = (c: CatalogItem) => {
    const on = placed[c.id] !== undefined;
    return <CharmButton key={c.id} charm={c} k={110 + ((charms.indexOf(c) * 37) % 80)} sway={sway} on={on} onTap={() => clip(c.id, on ? -1 : free)} onDrop={(p) => drop(c.id, p)} />;
  };

  return (
    <MotionConfig reducedMotion="user">
      <section aria-label="Charm bar" className="relative isolate flex min-h-svh flex-col overflow-hidden bg-white wide:h-svh wide:min-h-[660px]" onPointerMove={(e) => x.set(e.clientX)}>
        <div className="relative grid flex-1 content-start gap-2 px-4 pt-14 wide:pt-4 wide:grid-cols-[1.02fr_1fr] wide:content-stretch wide:gap-0 wide:px-8">
          <div className="flex flex-col pt-2 wide:justify-center wide:pt-0 wide:pb-6">
            <H className="display text-[clamp(3.4rem,17vw,5rem)] wide:text-[min(8.6vw,16svh)]">Your bag. Your charms. Your chaos.</H>
            <div className="mt-7 hidden items-center gap-6 wide:flex">
              <button onClick={buy} className="btn bg-choc text-white">Get this one, {rs(total)}</button>
              <p aria-live="polite" className="text-[15px] leading-snug">{bag.name}<br />{count === 0 ? "with no charms yet" : `with ${count} charm${count > 1 ? "s" : ""}`}</p>
            </div>
          </div>

          <div className="relative grid min-h-[min(80vw,34rem)] place-items-center wide:min-h-0">
            <ToteShape className={`absolute top-[2%] left-1/2 h-[104%] -translate-x-1/2 transition-colors duration-500 wide:-top-[7%] wide:h-[116%] ${/lime/i.test(colour ?? "") ? "text-choc" : "text-lime"}`} />
            <motion.div
              ref={stage}
              className={`relative ${shape} wide:mt-[7svh]`}
              initial={{ y: -80, rotate: -7, opacity: 0 }}
              animate={{ y: 0, rotate: 0, opacity: 1 }}
              transition={{ type: "spring", stiffness: 90, damping: 10 }}
            >
              <div className="absolute inset-x-[4%] -bottom-[3%] h-[9%] rounded-[50%] bg-choc/50 blur-lg" />
              {colours.map((c) => (
                <Image key={c.id} src={c.photo} alt={c.id === colour ? `${bag.name} in ${c.name}` : ""} fill sizes="(min-width: 900px) 38vw, 78vw" draggable={false}
                  className={`object-contain transition-opacity duration-500 select-none ${c.id === colour ? "opacity-100" : "opacity-0"}`} />
              ))}
              {charms.filter((c) => placed[c.id] !== undefined).map((c) => {
                const h = hooks[placed[c.id]!];
                return (
                  <div key={c.id} className="absolute z-10 -translate-x-1/2" style={{ left: `${h.x * 100}%`, top: `${h.y * 100}%` }}>{button(c)}</div>
                );
              })}
            </motion.div>
          </div>
        </div>

        <div className="relative z-10 mt-4 flex flex-col gap-3 border-t-[6px] border-[#d9b65c] bg-choc px-4 pt-0 pb-5 text-white wide:mt-0 wide:h-44 wide:flex-row wide:items-stretch wide:gap-10 wide:px-8 wide:pb-0">
          <div className="order-2 flex items-center justify-between gap-6 wide:order-1 wide:w-64 wide:flex-col wide:items-start wide:justify-center wide:gap-3">
            <p className="text-[15px] leading-snug">Drag a charm onto the bag, or tap to clip it on.</p>
            <div className="flex wide:-ml-2">
              {colours.length > 1 && colours.map((c) => (
                <button key={c.id} aria-label={c.name} aria-pressed={c.id === colour} onClick={() => setColour(c.id)} className="grid size-11 place-items-center rounded-full">
                  <span className={`size-7 rounded-full ring-2 transition-transform duration-300 ${c.id === colour ? "scale-125 ring-white" : "ring-white/35"}`} style={{ background: c.hex }} />
                </button>
              ))}
            </div>
          </div>
          <ul className="order-1 grid flex-1 grid-cols-6 wide:order-2">
            {charms.map((c) => (
              <li key={c.id} className="flex min-h-24 justify-center wide:min-h-0">{placed[c.id] === undefined ? button(c) : null}</li>
            ))}
          </ul>
          <button onClick={buy} className="btn order-3 bg-lime text-choc wide:hidden">Get this one, {rs(total)}</button>
        </div>
      </section>
    </MotionConfig>
  );
}
