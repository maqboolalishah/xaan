"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";

const tick = (f: () => void) => { const t = setInterval(f, 1000); return () => clearInterval(t); };
const now = () => Math.floor(Date.now() / 1000);

export function Countdown({ to, className = "" }: { to: string; className?: string }) {
  const s = useSyncExternalStore(tick, now, () => null);
  const router = useRouter();
  const [end] = useState(() => Math.floor(Date.parse(to) / 1000));
  const left = s === null ? null : Math.max(0, end - s);
  useEffect(() => { if (left === 0) router.refresh(); }, [left, router]); // unlock the bag the moment it drops
  const parts = left === null ? ["--", "--", "--", "--"] : [left / 86400, (left / 3600) % 24, (left / 60) % 60, left % 60].map((n) => String(Math.floor(n)).padStart(2, "0"));
  return (
    <div role="timer" className={`grid grid-cols-4 gap-3 md:gap-6 ${className}`}>
      {["days", "hours", "min", "sec"].map((u, i) => (
        <div key={u}><span className="display block text-6xl tabular-nums md:text-8xl">{parts[i]}</span><span className="mt-1 block text-sm">{u}</span></div>
      ))}
    </div>
  );
}
