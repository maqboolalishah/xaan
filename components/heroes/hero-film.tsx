"use client";

import { useReducedMotion } from "motion/react";
import { Pause, Play } from "lucide-react";
import { useEffect, type RefObject } from "react";

// The film behind the hero. To change it, replace /public/hero/skate.mp4 (wide, no sound needed, about 1 MB)
// and /public/hero/skate.webp (its first frame).
// The film is already graded in chocolate. Shade at the top and bottom keeps the menu and buttons easy to read,
// and a warm light in the middle lifts the bag off it.
export function HeroFilm({ video, onChange }: { video: RefObject<HTMLVideoElement | null>; onChange: (playing: boolean) => void }) {
  const reduce = useReducedMotion();

  useEffect(() => {
    if (!reduce) video.current?.play().catch(() => {}); // some phones refuse in low-power mode; the still stays
  }, [reduce, video]);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <video
        ref={video}
        muted
        loop
        playsInline
        preload="none"
        poster="/hero/skate.webp"
        onPlay={() => onChange(true)}
        onPause={() => onChange(false)}
        className="absolute inset-0 size-full object-cover"
      >
        <source src="/hero/skate.mp4" type="video/mp4" />
      </video>
      <div className="absolute inset-0 bg-[radial-gradient(46%_52%_at_50%_68%,rgb(222_178_142/0.62),transparent)]" />
      <div className="absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-choc/90 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-[46%] bg-gradient-to-t from-choc via-choc/70 to-transparent wide:hidden" />
      <div className="absolute inset-0 hidden bg-[radial-gradient(42%_62%_at_0%_100%,rgb(42_22_16/0.92),transparent),radial-gradient(36%_52%_at_100%_100%,rgb(42_22_16/0.9),transparent)] wide:block" />
    </div>
  );
}

export function FilmToggle({ video, playing, name = "background video" }: { video: RefObject<HTMLVideoElement | null>; playing: boolean; name?: string }) {
  return (
    <button
      aria-label={`${playing ? "Pause" : "Play"} ${name}`}
      onClick={() => (playing ? video.current?.pause() : video.current?.play())}
      className="grid size-11 place-items-center rounded-full border border-white/50 transition-colors hover:bg-white hover:text-choc"
    >
      {playing ? <Pause size={18} /> : <Play size={18} />}
    </button>
  );
}
