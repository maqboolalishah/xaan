import { dropOf, isLocked } from "./drops";
import type { Category, Drop, Mood, Product } from "./types";

// The slim version of a product that is sent to the browser.
export interface CatalogItem {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  category: Category;
  moods: Mood[];
  price: number;
  compareAt: number | null;
  litres: number;
  fitsLaptop: boolean;
  createdAt: string;
  locked: boolean;
  opensAt: string | null;
  colours: { id: string; name: string; hex: string; stock: number; photo: string }[];
}

export const toCatalog = (products: Product[], drops: Drop[]): CatalogItem[] =>
  products.map((p) => ({
    id: p.id, slug: p.slug, name: p.name, tagline: p.tagline, category: p.category, moods: p.moods, price: p.price, compareAt: p.compareAt, litres: p.litres, fitsLaptop: p.fitsLaptop, createdAt: p.createdAt,
    locked: isLocked(p, drops), opensAt: dropOf(p, drops)?.startsAt ?? null,
    colours: p.colours.map((c) => ({ id: c.id, name: c.name, hex: c.hex, stock: c.stock, photo: c.photos[0] ?? "" })),
  }));

// The bag on the charm bar: the Satchel when it's on sale, otherwise the newest bag that is.
export const charmBag = (catalog: CatalogItem[]) => {
  const bags = catalog.filter((p) => p.category !== "charm" && !p.locked && inStock(p));
  return bags.find((p) => p.slug === "the-satchel") ?? bags[0];
};
export const inStock = (p: CatalogItem) => p.colours.some((c) => c.stock > 0);
