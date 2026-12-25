"use client";

import { ArrowRight, Minus, Plus, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { rs } from "@/lib/format";
import { Photo } from "../ui/photo";
import { Sheet } from "../ui/sheet";
import { NAV } from "./header";
import { useShop } from "./shop-provider";
import { WhatsAppOrder } from "./whatsapp-order";

export function CartLines() {
  const { lines, setQty } = useShop();
  return (
    <ul className="flex flex-col gap-5">
      {lines.map(({ line, item, colour }) => (
        <li key={`${line.p}/${line.c}`} className="flex gap-4">
          <Link aria-label={item.name} href={`/product/${item.slug}?colour=${colour.id}`} className="relative block size-24 shrink-0 overflow-hidden rounded-2xl bg-milk"><Photo src={colour.photo} alt="" sizes="96px" /></Link>
          <div className="flex min-w-0 flex-1 flex-col justify-between">
            <div className="flex justify-between gap-3">
              <div><p className="font-semibold">{item.name}</p>{item.category !== "charm" ? <p className="text-sm">{colour.name}</p> : null}</div>
              <p className="font-semibold whitespace-nowrap">{rs(item.price * line.q)}</p>
            </div>
            {colour.stock < line.q ? <p className="text-sm font-semibold text-[#a3261c]">{colour.stock ? `Only ${colour.stock} left. Lower the amount.` : "Sold out. Remove it to continue."}</p> : null}
            <div className="flex items-center justify-between">
              <div className="-ml-3 flex items-center">
                <button aria-label={`One less ${item.name}`} onClick={() => setQty(line.p, line.c, line.q - 1)} className="grid size-11 place-items-center"><Minus size={16} /></button>
                <span className="w-5 text-center font-semibold tabular-nums">{line.q}</span>
                <button aria-label={`One more ${item.name}`} disabled={line.q >= Math.min(20, colour.stock)} onClick={() => setQty(line.p, line.c, line.q + 1)} className="grid size-11 place-items-center disabled:opacity-30"><Plus size={16} /></button>
              </div>
              <button aria-label={`Remove ${item.name}`} onClick={() => setQty(line.p, line.c, 0)} className="-mr-3 grid size-11 place-items-center"><X size={18} /></button>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

function CartPanel() {
  const { lines, chatLines, subtotal, settings, ordersOpen, catalog, add, setPanel } = useShop();
  const chat = Boolean(settings.whatsapp && chatLines.length);
  const left = settings.freeShippingOver - subtotal;
  const charm = catalog.find((c) => c.category === "charm" && c.colours[0].stock > 0 && !lines.some((l) => l.item.id === c.id));
  if (!lines.length)
    return (
      <div className="flex flex-1 flex-col items-start justify-center gap-6 px-5 pb-20 md:px-8">
        <p className="display text-5xl">A bag with no bags in it.</p>
        <Link href="/shop" onClick={() => setPanel(null)} className="btn bg-lime">Fix that</Link>
      </div>
    );
  return (
    <>
      <div className="flex-1 overflow-y-auto px-5 py-2 md:px-8">
        <CartLines />
        {charm ? (
          <button onClick={() => add([{ p: charm.id, c: charm.colours[0].id }])} className="mt-6 flex w-full items-center gap-3 rounded-2xl bg-milk p-3 pr-5 text-left transition-colors hover:bg-lime">
            <span className="relative size-14 shrink-0"><Photo src={charm.colours[0].photo} alt="" sizes="56px" pad="p-1" /></span>
            <span className="flex-1 text-sm">Bring <b>{charm.name}</b> along<br />{rs(charm.price)}</span>
            <Plus size={20} />
          </button>
        ) : null}
      </div>
      <div className="px-5 pt-4 pb-5 shadow-[0_-12px_24px_-16px_rgb(42_22_16/0.35)] md:px-8 md:pb-8">
        {settings.freeShippingOver ? <p className="mb-3 text-sm">{left > 0 ? `${rs(left)} more and delivery is free.` : "Delivery is free on this order."}</p> : null}
        <p className="mb-4 flex items-baseline justify-between font-semibold">Subtotal <span className="display text-3xl">{rs(subtotal)}</span></p>
        <div className="grid gap-2.5">
          {ordersOpen || !chat ? <Link href="/checkout" onClick={() => setPanel(null)} className="btn w-full bg-choc text-white">Check out <ArrowRight size={18} /></Link> : null}
          {chat ? <WhatsAppOrder lines={chatLines} className={ordersOpen ? "bg-milk hover:bg-lime" : "bg-choc text-white hover:bg-cocoa"} /> : null}
        </div>
      </div>
    </>
  );
}

function SearchPanel() {
  const { catalog, setPanel } = useShop();
  const [q, setQ] = useState("");
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const hits = words.length
    ? catalog.filter((p) => { const hay = [p.name, p.tagline, p.category, ...p.moods, ...p.colours.map((c) => c.name)].join(" ").toLowerCase(); return words.every((w) => hay.includes(w)); })
    : catalog.filter((p) => p.category !== "charm").slice(0, 4);
  return (
    <div className="overflow-y-auto px-5 pb-8 md:px-8">
      <input autoFocus type="search" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search bags and charms" placeholder="Lime, campus, backpack" className="display w-full border-b-2 border-choc bg-transparent pb-2 text-4xl outline-none placeholder:text-choc/45 md:text-6xl" />
      <p aria-live="polite" className="mt-4 text-sm">{words.length ? (hits.length ? `${hits.length} found` : `Nothing for "${q}". Try a colour or a mood.`) : "Popular right now"}</p>
      <ul className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-6">
        {hits.slice(0, 6).map((p) => {
          const colour = p.colours.find((c) => words.some((w) => c.name.toLowerCase().includes(w))) ?? p.colours[0];
          return (
          <li key={p.id}>
            <Link href={`/product/${p.slug}?colour=${colour.id}`} onClick={() => setPanel(null)} className="group block">
              <span className="relative block aspect-square overflow-hidden rounded-2xl bg-milk transition-colors group-hover:bg-lime"><Photo src={colour.photo} alt="" sizes="200px" /></span>
              <span className="mt-2 block font-semibold">{p.name}</span>
              <span className="text-sm">{rs(p.price)}</span>
            </Link>
          </li>
          );
        })}
      </ul>
    </div>
  );
}

export function Panels() {
  const { panel, setPanel } = useShop();
  const path = usePathname();
  const close = () => setPanel(null);
  useEffect(() => { setPanel(null); }, [path, setPanel]);
  return (
    <>
      <Sheet title="Your cart" open={panel === "cart"} onClose={close}><CartPanel /></Sheet>
      <Sheet title="Search" side="top" open={panel === "search"} onClose={close}>{panel === "search" ? <SearchPanel /> : null}</Sheet>
      <Sheet title="Menu" side="left" open={panel === "menu"} onClose={close} className="bg-choc text-white">
        <nav aria-label="Menu" className="flex flex-1 flex-col justify-between overflow-y-auto px-5 pt-4 pb-8">
          <ul>{NAV.map((l) => <li key={l.href}><Link href={l.href} onClick={close} className="display block py-2 text-6xl">{l.label}</Link></li>)}</ul>
          <ul className="grid grid-cols-2 text-base">
            {[["/wishlist", "Wishlist"], ["/track", "Track an order"], ["/shipping-returns", "Delivery and returns"], ["/faq", "Questions"], ["/about", "About"], ["/contact", "Contact"]].map(([h, l]) => <li key={h}><Link href={h} onClick={close} className="block py-3">{l}</Link></li>)}
          </ul>
        </nav>
      </Sheet>
    </>
  );
}
