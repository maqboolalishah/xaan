"use client";

import { Heart, Menu, Search, ShoppingBag } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Wordmark } from "../wordmark";
import { useShop } from "./shop-provider";

export const NAV = [
  { href: "/drops", label: "New drops" },
  { href: "/shop", label: "Bags" },
  { href: "/charms", label: "Charms" },
  { href: "/lookbook", label: "Lookbook" },
];

export function HeaderBar({ logo = true }: { logo?: boolean }) {
  const { count, wishlist, setPanel } = useShop();
  const path = usePathname();
  return (
    <div className="relative z-30 flex h-16 items-center justify-between px-4 md:h-20 md:px-8">
      <div className="flex items-center gap-2 md:gap-9">
        <button aria-label="Open menu" onClick={() => setPanel("menu")} className="-ml-2 grid size-11 place-items-center md:hidden"><Menu /></button>
        {logo ? <Link href="/" aria-label="XAAN home"><Wordmark className="h-6 w-auto md:h-7" /></Link> : null}
        <nav aria-label="Main" className="hidden gap-7 text-[15px] font-medium md:flex">
          {NAV.map((l) => (
            <Link key={l.href} href={l.href} aria-current={path === l.href ? "page" : undefined} className="py-3 decoration-2 underline-offset-8 hover:underline aria-[current]:underline">{l.label}</Link>
          ))}
        </nav>
      </div>
      <div className="flex items-center gap-1">
        <button aria-label="Search" onClick={() => setPanel("search")} className="grid size-11 place-items-center"><Search size={21} /></button>
        <Link href="/wishlist" aria-label={`Wishlist, ${wishlist.length} saved`} className="hidden size-11 place-items-center md:grid"><Heart size={21} fill={wishlist.length ? "currentColor" : "none"} /></Link>
        <button aria-label={`Cart, ${count} ${count === 1 ? "item" : "items"}`} onClick={() => setPanel("cart")} className="relative -mr-2 grid size-11 place-items-center">
          <ShoppingBag size={21} />
          {count ? (
            <motion.span key={count} initial={{ scale: 1.7 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 400, damping: 14 }} className="absolute top-0.5 right-0 grid h-5 min-w-5 place-items-center rounded-full bg-lime px-1 text-[11px] font-bold text-choc ring-2 ring-choc">{count}</motion.span>
          ) : null}
        </button>
      </div>
    </div>
  );
}

// On the homepage the hero carries its own header, so this one slides in once the hero is gone.
export function Header() {
  const home = usePathname() === "/";
  const [past, setPast] = useState(false);
  useEffect(() => {
    const check = () => setPast(window.scrollY > window.innerHeight * 0.85);
    check();
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, []);
  const hidden = home && !past;
  return (
    <header inert={hidden} className={`inset-x-0 top-0 z-40 bg-white text-choc transition-transform duration-400 ease-out ${home ? "fixed" : "sticky"} ${hidden ? "-translate-y-full" : ""}`}>
      <HeaderBar />
    </header>
  );
}
