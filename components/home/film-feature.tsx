"use client";

import { useReducedMotion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { CatalogItem } from "@/lib/catalog";
import { FilmToggle } from "../heroes/hero-film";

// XAAN's own reel, cut down to a silent loop: the shots with template text are out, and so is the music,
// which is only cleared for Instagram. To change it, replace the files in /public/film and this link.
const REEL = "https://www.instagram.com/reel/DUvg-pHAh04/";

export function FilmFeature({ item }: { item: CatalogItem }) {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const reduce = useReducedMotion();

  // Loads and plays only while it is on screen. Once someone presses pause, it stays paused.
  const held = useRef(false);
  useEffect(() => {
    const v = video.current;
    if (!v || reduce) return;
    const seen = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) v.pause();
      else if (!held.current) v.play().catch(() => {}); // refused in low-power mode; the still and the button stay
    }, { threshold: 0.25 });
    seen.observe(v);
    return () => seen.disconnect();
  }, [reduce]);

  return (
    <section aria-labelledby="film" className="overflow-hidden bg-choc text-white">
      <div className="wrap grid items-center gap-8 py-16 md:grid-cols-[1fr_auto] md:gap-10 md:py-24 lg:gap-16">
        <div>
          <h2 id="film" className="display text-7xl leading-[0.88] lg:text-[min(10vw,10rem)]">Live your life.</h2>
          <p className="mt-4 text-lg md:mt-6 md:text-xl">We&apos;ll hold your stuff.</p>
          <div className="mt-8 hidden flex-wrap gap-3 md:flex"><Actions item={item} /></div>
        </div>
        <div className="flex items-center gap-4 lg:gap-5">
          <Still src="/film/carry.webp" alt="Person in a lime beanie carrying the bag by its handle" className="translate-y-14" />
          <div className="relative aspect-[9/16] w-full overflow-hidden rounded-3xl bg-cocoa md:h-[min(44rem,80svh)] md:w-auto">
            <video
              ref={video}
              muted
              loop
              playsInline
              preload="none"
              poster="/film/live.webp"
              aria-label={`Three friends out walking with ${item.name}`}
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              className="absolute inset-0 size-full object-cover"
            >
              <source src="/film/live.mp4" type="video/mp4" />
            </video>
            <span onClickCapture={() => { held.current = playing; }} className="absolute right-4 bottom-4 rounded-full bg-choc/70"><FilmToggle video={video} playing={playing} name="film" /></span>
          </div>
          <Still src="/film/back.webp" alt="Person seen from behind, wearing the bag on both shoulders" className="-translate-y-14" />
        </div>
        <div className="flex flex-col gap-3 md:hidden"><Actions item={item} /></div>
      </div>
    </section>
  );
}

function Actions({ item }: { item: CatalogItem }) {
  return (
    <>
      <Link href={`/product/${item.slug}`} className="btn bg-lime text-choc">Shop {item.name}</Link>
      <a href={REEL} target="_blank" rel="noopener noreferrer" className="btn border border-white/40 text-white hover:bg-white hover:text-choc">Watch with sound on Instagram</a>
    </>
  );
}

// Wide screens only: smaller ones have room for the film alone.
function Still({ src, alt, className }: { src: string; alt: string; className: string }) {
  return <div className={`relative hidden aspect-[3/5] w-[14vw] max-w-60 overflow-hidden rounded-3xl min-[1200px]:block ${className}`}><Image src={src} alt={alt} fill sizes="(min-width: 1200px) 15rem, 1px" className="object-cover" /></div>;
}
