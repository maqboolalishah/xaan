"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { AnimatePresence, motion, MotionConfig, useMotionValue, useReducedMotion, useSpring, useTransform, type PanInfo } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { MadeInTag } from "../made-in";
import type { CatalogItem } from "@/lib/catalog";
import { rs, saleNote } from "@/lib/format";
import { HeaderBar } from "../store/header";
import { Wordmark } from "../wordmark";
import { FilmToggle, HeroFilm } from "./hero-film";

// The XAAN letters change colour with the bag. Each look takes the next one its bag stands out against.
const MARKS = ["#ffffff", "#d6ff3f"];
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const far = (a: string, b: string) => Math.hypot(...rgb(a).map((v, i) => v - rgb(b)[i])) > 100;
type Look = CatalogItem["colours"][number] & { mark: string };
function toLooks(colours: CatalogItem["colours"]): Look[] {
  let last = -1;
  return colours.map((c) => {
    const order = [1, 2].map((n) => (last + n) % MARKS.length);
    last = order.find((n) => far(c.hex, MARKS[n])) ?? order[0];
    return { ...c, mark: MARKS[last] };
  });
}
const SIZES = "(min-width: 900px) 50vw, 96vw";

function Backdrop({ look, intro }: { look: Look; intro: boolean }) {
  const cls = "absolute inset-x-0 mx-auto";
  return (
    <div className="absolute inset-0 overflow-hidden" style={{ color: look.mark }}>
      <Wordmark animate={intro} className={`${cls} top-[4.25rem] w-[calc(100vw-2rem)] max-w-[40rem] wide:top-20 wide:w-[min(100vw-4rem,152svh)] wide:max-w-none`} />
    </div>
  );
}

const bag = {
  enter: (d: number) => ({ x: `${d * 110}vw`, rotate: d * 22 }),
  rest: { x: 0, rotate: 0 },
  exit: (d: number) => ({ x: `${d * -110}vw`, rotate: d * -22 }),
};

export function SwipeHero({ item, line, volume, saleName }: { item: CatalogItem; line: string; volume?: string; saleName?: string }) {
  const looks = useMemo(() => toLooks(item.colours), [item.colours]);
  const [{ now, was, dir }, set] = useState({ now: 0, was: 0, dir: 0 });
  const reduce = useReducedMotion();
  const film = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const look = looks[now];

  const go = (to: number, d: number) => set((s) => (to === s.now ? s : { now: to, was: s.now, dir: d }));
  const step = (d: number) => go((now + d + looks.length) % looks.length, d);
  const onDragEnd = (_: unknown, i: PanInfo) => {
    if (Math.abs(i.offset.x) > 90 || Math.abs(i.velocity.x) > 500) step(i.offset.x < 0 ? 1 : -1);
  };

  // The bag leans gently toward the pointer.
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const lean = { stiffness: 90, damping: 16 };
  const rotateY = useSpring(useTransform(px, [-1, 1], [-12, 12]), lean);
  const swing = useTransform(px, [-1, 1], [5, -13]);
  const rotateX = useSpring(useTransform(py, [-1, 1], [7, -7]), lean);

  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-roledescription={looks.length > 1 ? "carousel" : undefined}
        aria-label={looks.length > 1 ? `${item.name}, choose a colour` : item.name}
        className="relative isolate flex h-svh min-h-[540px] wide:min-h-[620px] flex-col overflow-hidden bg-choc text-white"
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }}
        onPointerMove={(e) => {
          if (e.pointerType !== "mouse") return;
          px.set((e.clientX / window.innerWidth) * 2 - 1);
          py.set((e.clientY / window.innerHeight) * 2 - 1);
        }}
      >
        {/* The letters' new colour opens from behind the bag, over the old one. */}
        <div className="absolute inset-0 -z-10">
          <HeroFilm video={film} onChange={setPlaying} />
          <Backdrop look={looks[was]} intro={dir === 0} />
          {dir !== 0 ? (
            <motion.div
              key={now}
              className="absolute inset-0"
              initial={{ clipPath: "circle(0% at 50% 68%)" }}
              animate={{ clipPath: "circle(125% at 50% 68%)" }}
              transition={{ duration: reduce ? 0 : 0.95, ease: [0.65, 0, 0.2, 1] }}
            >
              <Backdrop look={look} intro={false} />
            </motion.div>
          ) : null}
        </div>

        <header><HeaderBar logo={false} /></header>

        <div className={`pointer-events-none absolute inset-x-4 top-[calc(4.25rem+min(17vw,7rem))] ${item.compareAt ? "bottom-[13.5rem]" : "bottom-[11.5rem]"} z-10 mx-auto max-w-[min(36rem,60svh)] [perspective:1200px] wide:inset-x-0 wide:top-auto wide:bottom-[5svh] wide:aspect-[1491/1062] wide:w-[min(50vw,84svh)] wide:max-w-none`}>
          <motion.div
            className="absolute inset-0"
            initial={{ y: "-130%", rotate: -14 }}
            animate={{ y: 0, rotate: 0 }}
            transition={{ type: "spring", stiffness: 70, damping: 11, delay: 0.35 }}
          >
            <AnimatePresence initial={false} custom={dir}>
              <motion.div
                key={look.id}
                custom={dir}
                variants={bag}
                initial="enter"
                animate="rest"
                exit="exit"
                transition={{ type: "spring", stiffness: 95, damping: 17 }}
                className="absolute inset-0"
              >
                <div className="absolute inset-x-[6%] -bottom-[4%] h-[10%] rounded-[50%] bg-black/45 blur-xl" />
                <motion.div
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.55}
                  onDragEnd={onDragEnd}
                  style={{ rotateX, rotateY }}
                  className="pointer-events-auto absolute inset-0 cursor-grab touch-pan-y active:cursor-grabbing"
                >
                  <Image src={look.photo} alt={`${item.name} in ${look.name}`} fill preload={now === 0} sizes={SIZES} draggable={false} className="object-contain object-bottom select-none" />
                </motion.div>
              </motion.div>
            </AnimatePresence>
            {/* This box is the size of the bag in the photo, so the tag always hangs off the front pocket and clears the XAAN mark. */}
            <div className="pointer-events-none absolute inset-0 grid place-items-end justify-center [container-type:size]">
              <div className="relative aspect-[1300/1689] w-[min(100cqw,76.97cqh)]">
                <MadeInTag sway={swing} className="absolute top-[30%] left-[79%] -ml-[4.8em] text-[min(3cqw,2.31cqh)]" />
              </div>
            </div>
          </motion.div>
        </div>

        {/* Fetch the other colours early so a swipe never shows an empty stage. */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-20 h-px opacity-0">
          {looks.map((l) => (
            <Image key={l.id} src={l.photo} alt="" fill loading="eager" sizes={SIZES} />
          ))}
        </div>

        <div className="relative z-20 mt-auto flex flex-col gap-2.5 px-4 pb-5 wide:flex-row wide:items-end wide:justify-between wide:px-8 wide:pb-8">
          <div className="wide:max-w-[23vw]">
            <h1 className="display text-[min(7vw,2.5rem)] wide:text-[clamp(2rem,3.5vw,4rem)]">{line}</h1>
            <Link href={`/product/${item.slug}?colour=${look.id}`} className="btn mt-6 hidden h-14 rounded-full bg-lime px-8 text-lg font-semibold text-choc transition-[background-color,transform] duration-300 hover:bg-white active:scale-95 wide:inline-flex">
              Shop {item.name}
            </Link>
          </div>

          <div className="flex items-end justify-between gap-4 wide:flex-col wide:items-end">
            <p aria-live="polite" className="wide:text-right">
              <span className="block text-[13px] whitespace-nowrap wide:text-base">{volume ? `${volume}: ` : ""}{item.name} in {look.name}</span>
              <span className="display text-[1.7rem] wide:text-5xl">{rs(item.price)}</span>
              {item.compareAt ? <s className="ml-2 text-[15px] wide:text-lg">{rs(item.compareAt)}</s> : null}
              {saleNote(item) ? <span className="block text-[13px] font-semibold text-lime wide:mt-1 wide:text-base">{saleNote(item, saleName)}</span> : null}
            </p>
            <div className="flex items-center gap-1">
              {looks.length > 1 ? <button aria-label="Previous colour" onClick={() => step(-1)} className="hidden size-11 place-items-center wide:grid"><ArrowLeft size={20} /></button> : null}
              {looks.length > 1 && looks.map((l, i) => (
                <button key={l.id} aria-label={l.name} aria-pressed={i === now} onClick={() => go(i, i > now ? 1 : -1)} className="grid size-11 place-items-center rounded-full">
                  <span className={`size-7 rounded-full ring-2 ring-offset-0 transition-transform duration-300 ${i === now ? "scale-125 ring-current" : "ring-current/35"}`} style={{ background: l.hex }} />
                </button>
              ))}
              {looks.length > 1 ? <button aria-label="Next colour" onClick={() => step(1)} className="hidden size-11 place-items-center wide:grid"><ArrowRight size={20} /></button> : null}
              <FilmToggle video={film} playing={playing} />
            </div>
          </div>
          <Link href={`/product/${item.slug}?colour=${look.id}`} className="btn h-13 bg-lime text-base font-semibold text-choc active:scale-[0.98] wide:hidden">
            Shop {item.name}
          </Link>
        </div>
      </section>
    </MotionConfig>
  );
}
