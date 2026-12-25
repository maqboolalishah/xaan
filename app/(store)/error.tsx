"use client";

export default function StoreError({ reset }: { reset: () => void }) {
  return <div className="wrap min-h-[60svh] py-20"><h1 className="display text-6xl md:text-8xl">Something ripped.</h1><p className="mt-4 mb-6 text-lg">This page didn&apos;t load. Your cart is safe.</p><button onClick={reset} className="btn bg-lime">Try again</button></div>;
}
