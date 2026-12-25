import type { Metadata } from "next";
import Link from "next/link";
import { BagGrid } from "@/components/store/bag-grid";
import { ProductCard } from "@/components/store/product-card";
import { SortSelect } from "@/components/store/sort-select";
import { inStock } from "@/lib/catalog";
import { getShop } from "@/lib/store-data";
import { CATEGORIES, MOODS } from "@/lib/types";

export const metadata: Metadata = { title: "All bags", description: "Every XAAN bag you can get right now. Made in Pakistan.", alternates: { canonical: "/shop" } };

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function Shop({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const now = { type: one(sp.type), mood: one(sp.mood), colour: one(sp.colour), sort: one(sp.sort) };
  const bags = (await getShop()).catalog.filter((p) => p.category !== "charm");
  const link = (change: Partial<typeof now>) => {
    const q = new URLSearchParams(Object.entries({ ...now, ...change }).filter(([, v]) => v));
    return q.size ? `/shop?${q}` : "/shop";
  };
  const types = CATEGORIES.filter((c) => bags.some((p) => p.category === c.id));
  const colours = [...new Map(bags.flatMap((p) => p.colours).map((c) => [c.name, c.hex]))];
  const list = bags
    .filter((p) => (!now.type || p.category === now.type) && (!now.mood || p.moods.some((m) => m === now.mood)) && (!now.colour || p.colours.some((c) => c.name === now.colour)))
    .map((p) => (now.colour ? { ...p, colours: [...p.colours].sort((a, b) => Number(b.name === now.colour) - Number(a.name === now.colour)) } : p))
    .sort((a, b) => (now.sort === "low" ? a.price - b.price : now.sort === "high" ? b.price - a.price : Number(inStock(b)) - Number(inStock(a))));
  const mood = MOODS.find((m) => m.id === now.mood);
  const chip = "inline-flex h-11 items-center rounded-full px-5 text-[15px] font-semibold whitespace-nowrap transition-colors";

  return (
    <div className="wrap pt-6 pb-20 md:pt-10">
      <h1 className="display text-7xl md:text-[10rem]">{mood?.name ?? types.find((t) => t.id === now.type)?.name ?? "All bags"}</h1>
      {mood ? <p className="mt-3 text-lg">{mood.line}</p> : null}

      {/* Filters earn their place once there is more than one bag. */}
      {bags.length > 1 ? <div className="mt-8 flex flex-col gap-4 md:mt-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <nav aria-label="Type of bag" className="-mx-4 flex max-w-[100vw] gap-2 overflow-x-auto px-4 [scrollbar-width:none]">
            {[{ id: "", name: "Everything" }, ...types].map((t) => (
              <Link key={t.id} href={link({ type: t.id })} scroll={false} aria-current={now.type === t.id ? "true" : undefined} className={`${chip} ${now.type === t.id ? "bg-choc text-white" : "bg-milk hover:bg-lime"}`}>{t.name}</Link>
            ))}
          </nav>
          <SortSelect value={now.sort} />
        </div>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
          <nav aria-label="Mood" className="-mx-4 flex max-w-[100vw] gap-5 overflow-x-auto px-4 text-[15px] [scrollbar-width:none]">
            {MOODS.map((m) => <Link key={m.id} href={link({ mood: now.mood === m.id ? "" : m.id })} scroll={false} aria-current={now.mood === m.id ? "true" : undefined} className="py-2.5 whitespace-nowrap decoration-2 underline-offset-8 hover:underline aria-[current]:font-semibold aria-[current]:underline">{m.name}</Link>)}
          </nav>
          <nav aria-label="Colour" className="-ml-2 flex flex-wrap">
            {colours.map(([name, hex]) => (
              <Link key={name} href={link({ colour: now.colour === name ? "" : name })} scroll={false} aria-label={name} title={name} aria-current={now.colour === name ? "true" : undefined} className="grid size-11 place-items-center">
                <span className={`size-6 rounded-full ring-offset-2 ${now.colour === name ? "ring-2 ring-choc" : "ring-1 ring-choc/30"}`} style={{ background: hex }} />
              </Link>
            ))}
          </nav>
          {now.type || now.mood || now.colour ? <Link href="/shop" scroll={false} className="py-2.5 text-[15px] font-semibold underline underline-offset-4">Clear all</Link> : null}
        </div>
      </div> : null}

      <h2 className="sr-only">Results</h2>
      <p aria-live="polite" className="mt-6 mb-4 text-sm">{list.length} {list.length === 1 ? "bag" : "bags"}</p>
      {bags.length === 1 && list.length ? <BagGrid bags={list} /> : list.length ? (
        <div className="grid grid-cols-2 gap-x-3 gap-y-8 md:gap-x-5 md:gap-y-12 lg:grid-cols-3">
          {list.map((p, i) => <ProductCard key={`${p.id}-${now.colour}`} item={p} eager={i < 3} />)}
        </div>
      ) : (
        <div className="rounded-3xl bg-milk p-8 md:p-14"><p className="display text-5xl">Nothing matches all of that.</p><Link href="/shop" className="btn mt-6 bg-lime">Show every bag</Link></div>
      )}
    </div>
  );
}
