"use client";

import { createContext, useContext, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import type { CatalogItem } from "@/lib/catalog";
import type { Settings } from "@/lib/types";
import type { ChatLine } from "@/lib/whatsapp";

export interface Line { p: string; c: string; q: number }

// A tiny localStorage-backed list, shared between tabs.
function stored<T>(key: string) {
  const none: T[] = [];
  let raw: string | null = null;
  let value = none;
  const subs = new Set<() => void>();
  const get = () => {
    let now: string | null = null;
    try { now = localStorage.getItem(key); } catch {}
    if (now !== raw) {
      raw = now;
      try { const v = JSON.parse(now ?? "[]"); value = Array.isArray(v) ? v : none; } catch { value = none; }
    }
    return value;
  };
  const set = (v: T[]) => {
    try { localStorage.setItem(key, JSON.stringify(v)); } catch {}
    subs.forEach((f) => f());
  };
  const subscribe = (f: () => void) => {
    subs.add(f);
    window.addEventListener("storage", f);
    return () => { subs.delete(f); window.removeEventListener("storage", f); };
  };
  return { get, set, subscribe, server: () => none };
}
const cart = stored<Line>("xaan-cart");
const wishes = stored<string>("xaan-wishlist");

export type Panel = "cart" | "search" | "menu" | null;
interface Shop {
  catalog: CatalogItem[];
  settings: Pick<Settings, "shippingFee" | "freeShippingOver" | "whatsapp">;
  ordersOpen: boolean; // false while there is no database to keep orders in
  chatLines: ChatLine[]; // the cart as a WhatsApp order, or empty if something in it is short on stock
  lines: { line: Line; item: CatalogItem; colour: CatalogItem["colours"][number] }[];
  count: number;
  subtotal: number;
  add: (lines: { p: string; c: string }[], open?: boolean) => void;
  setQty: (p: string, c: string, q: number) => void;
  clear: () => void;
  wishlist: string[];
  toggleWish: (id: string) => void;
  panel: Panel;
  setPanel: (p: Panel) => void;
}
const Ctx = createContext<Shop | null>(null);
export const useShop = () => useContext(Ctx)!;

export function ShopProvider({ catalog, settings, ordersOpen, children }: { catalog: CatalogItem[]; settings: Shop["settings"]; ordersOpen: boolean; children: ReactNode }) {
  const raw = useSyncExternalStore(cart.subscribe, cart.get, cart.server);
  const wishlist = useSyncExternalStore(wishes.subscribe, wishes.get, wishes.server);
  const [panel, setPanel] = useState<Panel>(null);

  const value = useMemo<Shop>(() => {
    // Lines whose product or colour is gone simply drop out.
    const lines = raw.flatMap((line) => {
      const item = catalog.find((x) => x.id === line.p);
      const colour = item?.colours.find((x) => x.id === line.c);
      return item && colour && !item.locked ? [{ line, item, colour }] : [];
    });
    const max = (p: string, c: string) => Math.min(20, catalog.find((x) => x.id === p)?.colours.find((x) => x.id === c)?.stock ?? 0);
    return {
      catalog, settings, ordersOpen, lines, wishlist, panel, setPanel,
      chatLines: lines.some((l) => l.colour.stock < l.line.q) ? [] : lines.map(({ line, item, colour }) => ({ name: item.name, colour: item.category === "charm" ? undefined : colour.name, price: item.price, qty: line.q })),
      count: lines.reduce((n, l) => n + l.line.q, 0),
      subtotal: lines.reduce((n, l) => n + l.line.q * l.item.price, 0),
      add(more, open = true) {
        const next = cart.get().map((l) => ({ ...l }));
        for (const { p, c } of more) {
          const has = next.find((l) => l.p === p && l.c === c);
          if (has) has.q = Math.min(has.q + 1, Math.max(1, max(p, c)));
          else next.push({ p, c, q: 1 });
        }
        cart.set(next);
        if (open) setPanel("cart");
      },
      setQty: (p, c, q) => cart.set(q < 1 ? cart.get().filter((l) => l.p !== p || l.c !== c) : cart.get().map((l) => (l.p === p && l.c === c ? { ...l, q: Math.min(q, Math.max(1, max(p, c))) } : l))),
      clear: () => cart.set([]),
      toggleWish: (id) => wishes.set(wishes.get().includes(id) ? wishes.get().filter((x) => x !== id) : [...wishes.get(), id]),
    };
  }, [raw, wishlist, catalog, settings, ordersOpen, panel]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
