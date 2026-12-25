"use client";

import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import type { Mood } from "@/lib/types";

export interface MoodPanel { mood: { id: Mood; name: string; line: string }; photo: string; dark: boolean }

// How far each mood scrolls before the next one takes over.
const STEP = 62;
const LOOK: Record<Mood, { skin: string; btn: string; tilt: number }> = {
  campus: { skin: "bg-lime text-choc", btn: "bg-choc text-white", tilt: -5 },
  "night-out": { skin: "bg-choc text-white", btn: "bg-lime text-choc", tilt: 7 },
  errands: { skin: "bg-milk text-choc", btn: "bg-choc text-white", tilt: -6 },
  weekend: { skin: "bg-cocoa text-white", btn: "bg-lime text-choc", tilt: 5 },
};
// What flies out of the bag: picture, then where it lands from the middle (x in vw, y in svh), its turn and its width in vw.
type Thing = [src: string, x: number, y: number, turn: number, w: number];
const THINGS: Record<Mood, Thing[]> = {
  campus: [["items/laptop", -29, -17, -14, 33], ["items/book", 32, -15, 14, 23], ["items/headphones", -35, 9, -16, 25], ["items/bottle", 40, 13, 12, 13]],
  "night-out": [["items/lipstick", -33, -15, -18, 14], ["items/phone", 36, -15, 16, 17], ["charms/truck", -36, 7, -12, 21], ["charms/pompom", 37, 15, 16, 22]],
  errands: [["items/snacks", -32, -16, -14, 22], ["charms/daisy", 33, -16, 12, 22], ["items/bottle", -37, 9, -10, 13], ["items/phone", 37, 9, 14, 14]],
  weekend: [["items/hoodie", -29, -17, -16, 30], ["items/hoodie", 31, -15, 15, 28], ["items/headphones", -36, 9, -12, 23], ["items/hoodie", 35, 16, 22, 25]],
};
const CENTRE = "50% 55%";
const clamp = (n: number) => Math.min(1, Math.max(0, n));
const pop = (t: number) => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2; // overshoots a little, then settles

function Flying({ thing: [src, x, y, turn, w], open, n, calm }: { thing: Thing; open: MotionValue<number>; n: number; calm: boolean }) {
  // Each thing leaves the bag a beat after the last one.
  const t = useTransform(open, (v) => (calm ? 1 : pop(clamp((v - n * 0.09) / (1 - 3 * 0.09)))));
  const transform = useTransform(t, (v) => `translate(-50%, -50%) translate(${x * v}vw, ${y * v}svh) rotate(${turn * v - 70 * (1 - v)}deg) scale(${0.15 + 0.85 * v})`);
  return (
    <motion.div aria-hidden="true" style={{ transform, width: `${w}vw` }} className="absolute top-[55%] left-1/2 aspect-square max-w-44 will-change-transform">
      <div className="bob relative size-full" style={{ animationDelay: `${n * -0.8}s` }}><Image src={`/${src}.webp`} alt="" fill loading="eager" sizes="(min-width: 768px) 1px, 34vw" className="object-contain" /></div>
    </motion.div>
  );
}

function World({ panel: { mood, dark }, i, at, enter, on, calm }: { panel: MoodPanel; i: number; at: MotionValue<number>; enter: MotionValue<number>; on: boolean; calm: boolean }) {
  // 0 while hidden behind the bag, 1 once this mood fills the screen. The first one opens as the section arrives.
  const open = useTransform([at, enter], ([a, e]: number[]) => (i === 0 ? clamp((e - 0.45) / 0.5) : clamp((a - i + 0.28) / 0.5)));
  const clipPath = useTransform(open, (v) => (i === 0 || calm ? "none" : `circle(${v * 88}% at ${CENTRE})`));
  const opacity = useTransform(open, (v) => (calm && i > 0 ? v : 1));
  const rise = useTransform(open, (v) => `translateY(${calm ? 0 : (1 - pop(clamp((v - 0.25) / 0.75))) * 105}%)`);
  const fade = useTransform(open, (v) => (calm ? 1 : clamp((v - 0.6) / 0.4)));
  const look = LOOK[mood.id];
  return (
    <motion.div inert={!on} style={{ clipPath, opacity }} className={`absolute inset-0 ${look.skin}`}>
      {dark && mood.id === "night-out" ? <span className="absolute top-[55%] left-1/2 size-[66vw] max-h-[42svh] max-w-[42svh] -translate-x-1/2 -translate-y-1/2 rounded-full bg-lime" /> : null}
      {THINGS[mood.id].map((thing, n) => <Flying key={n} thing={thing} open={open} n={n} calm={calm} />)}
      <div className="absolute inset-x-4 top-[7.25rem]">
        <h2 className="display text-[min(14.5vw,7.4svh)]">{mood.name.split(" ").map((w, n) => <span key={n} className="mr-[0.22em] inline-block overflow-hidden pb-[0.12em] align-top"><motion.span style={{ transform: rise }} className="inline-block">{w}</motion.span></span>)}</h2>
      </div>
      <motion.div style={{ opacity: fade }} className="absolute inset-x-4 bottom-6">
        <p className="mb-4 text-center text-[17px]">{mood.line}</p>
        <Link href={`/shop?mood=${mood.id}`} className={`btn w-full active:scale-[0.98] ${look.btn}`}>Shop {mood.name}</Link>
      </motion.div>
    </motion.div>
  );
}

function Bar({ i, at, name, on, go }: { i: number; at: MotionValue<number>; name: string; on: boolean; go: () => void }) {
  const scaleX = useTransform(at, (a) => clamp(a - i));
  return (
    <button aria-label={name} aria-current={on ? "true" : undefined} onClick={go} className="flex h-11 flex-1 items-center">
      <span className="block h-1 w-full overflow-hidden rounded-full bg-current/25"><motion.span style={{ scaleX }} className="block h-full origin-left rounded-full bg-current" /></span>
    </button>
  );
}

// Phones only. The bag stays put while you scroll and each mood bursts open from behind it.
// With Reduce Motion on, the moods fade into each other instead: nothing flies, grows or tilts.
export function MoodScene({ panels }: { panels: MoodPanel[] }) {
  const box = useRef<HTMLElement>(null);
  const [now, setNow] = useState(0);
  const calm = useReducedMotion() ?? false;
  const last = panels.length;
  const { scrollYProgress } = useScroll({ target: box, offset: ["start start", "end end"] });
  const { scrollYProgress: arriving } = useScroll({ target: box, offset: ["start end", "start start"] });
  const soft = { stiffness: 190, damping: 30, mass: 0.5 };
  const enter = useSpring(arriving, soft);
  const at = useSpring(useTransform(scrollYProgress, (p) => p * last), soft);
  useMotionValueEvent(at, "change", (a) => setNow(Math.min(last - 1, Math.max(0, Math.floor(a + 0.05)))));

  // The bag squashes just before each burst, then springs up and leans the other way.
  const transform = useTransform([at, enter], ([a, e]: number[]) => {
    if (calm) return "translate(-50%, -50%)";
    const i = Math.round(a);
    const near = i > 0 && i < last ? clamp(1 - Math.abs(a - i + 0.12) / 0.22) : 0;
    const from = LOOK[panels[Math.max(0, Math.min(last - 1, i - 1))].mood.id].tilt;
    const to = LOOK[panels[Math.min(last - 1, i)].mood.id].tilt;
    const turn = from + (to - from) * clamp((a - i + 0.2) / 0.4);
    const lift = i > 0 && i < last ? Math.sin(Math.PI * clamp((a - i + 0.05) / 0.35)) * -5 : 0;
    return `translate(-50%, -50%) translateY(${lift + (1 - e) * 14}svh) rotate(${turn}deg) scale(${1 + near * 0.07}, ${1 - near * 0.15})`;
  });
  const go = (i: number) => {
    const el = box.current!;
    const step = (el.offsetHeight - window.innerHeight) / last;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + step * (i + (i ? 0.4 : 0.02)), behavior: calm ? "auto" : "smooth" });
  };
  const photos = [...new Set(panels.map((p) => p.photo))];

  return (
    <section ref={box} aria-label="Shop by mood" className="relative hidden scene:block" style={{ height: `${100 + STEP * last}svh` }}>
      <div className="sticky top-0 h-svh overflow-hidden">
        {panels.map((p, i) => <World key={p.mood.id} panel={p} i={i} at={at} enter={enter} on={i === now} calm={calm} />)}
        <motion.div style={{ transform }} className="pointer-events-none absolute top-[55%] left-1/2 h-[min(44svh,82vw)] w-[72vw] origin-bottom will-change-transform">
          {photos.map((src) => <Image key={src} src={src} alt="" fill loading="eager" sizes="(min-width: 900px) 50vw, 96vw" className={`object-contain drop-shadow-[0_18px_16px_rgb(20_8_4/0.4)] transition-opacity duration-300 ${panels[now].photo === src ? "opacity-100" : "opacity-0"}`} />)}
        </motion.div>
        <nav aria-label="Moods" className={`absolute inset-x-4 top-[4.25rem] flex gap-1.5 transition-colors duration-300 ${/text-white/.test(LOOK[panels[now].mood.id].skin) ? "text-white" : "text-choc"}`}>
          {panels.map((p, i) => <Bar key={p.mood.id} i={i} at={at} name={p.mood.name} on={i === now} go={() => go(i)} />)}
        </nav>
      </div>
    </section>
  );
}
