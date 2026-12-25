"use client";

import { ChevronDown } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";

export function SortSelect({ value }: { value: string }) {
  const router = useRouter();
  const params = useSearchParams();
  return (
    <label className="relative inline-flex items-center">
      <span className="sr-only">Sort bags</span>
      <select value={value} onChange={(e) => { const q = new URLSearchParams(params); if (e.target.value) q.set("sort", e.target.value); else q.delete("sort"); router.push(`/shop?${q}`, { scroll: false }); }} className="h-11 cursor-pointer appearance-none rounded-full bg-milk pr-11 pl-5 text-[15px] font-semibold">
        <option value="">Newest first</option>
        <option value="low">Price, low to high</option>
        <option value="high">Price, high to low</option>
      </select>
      <ChevronDown size={18} className="pointer-events-none absolute right-4" />
    </label>
  );
}
