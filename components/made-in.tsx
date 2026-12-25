"use client";

import { motion, useSpring, type MotionValue } from "motion/react";

// The swing tag that hangs off the hero bag, in the green and white of the flag.
// It swings from its chain as the pointer moves. All sizes are in em, so font-size scales the whole tag.
export function MadeInTag({ sway, className = "" }: { sway: MotionValue<number>; className?: string }) {
  const rotate = useSpring(sway, { stiffness: 60, damping: 5, mass: 1.1 });
  return (
    <motion.div style={{ rotate }} className={`origin-top ${className}`}>
      <span aria-hidden="true" className="mx-auto block size-[1.1em] rounded-full border-[0.2em] border-[#d9b65c]" />
      <span aria-hidden="true" className="mx-auto -mt-px block h-[2.6em] w-[0.36em]" style={{ backgroundImage: "radial-gradient(circle at 40% 35%, #fff6cf 0 18%, #d9b65c 45%, #7d5a1c 72%, transparent 76%)", backgroundSize: "0.36em 0.36em" }} />
      <div className="relative -mt-[1em] w-[9.6em] drop-shadow-[0_1em_1em_rgb(15_6_3/0.55)]">
        <div
          className="flex flex-col items-center px-[0.9em] pt-[2.7em] pb-[1.25em] text-center text-white"
          style={{
            clipPath: "polygon(24% 0, 76% 0, 100% 15%, 100% 100%, 0 100%, 0 15%)",
            background: "radial-gradient(circle at 50% 1.35em, transparent 0.36em, #d9b65c 0.38em 0.7em, transparent 0.73em), linear-gradient(155deg, #0b6b38, #01411c 62%)",
          }}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" className="size-[4em]" fill="currentColor">
            <path d="M14.6 20.6A9.6 9.6 0 1 1 11.2 2.3a8 8 0 1 0 9.9 11.6 9.6 9.6 0 0 1-6.5 6.7Z" />
            <path d="m17.3 3.4 1 2.5 2.7.2-2.1 1.7.7 2.6-2.3-1.4-2.3 1.4.7-2.6-2.1-1.7 2.7-.2Z" />
          </svg>
          <p className="mt-[0.6em]"><span className="block text-[1.15em] font-medium">Made in</span> <span className="display block text-[2.35em]">Pakistan</span></p>
        </div>
      </div>
    </motion.div>
  );
}
