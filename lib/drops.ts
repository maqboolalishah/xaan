import type { CatalogItem } from "./catalog";
import type { Drop, Product } from "./types";

export const dropOf = (p: Pick<Product, "dropId">, drops: Drop[]) => drops.find((d) => d.id === p.dropId) ?? null;

// A product in a drop can't be bought until the drop opens.
export const isLocked = (p: Pick<Product, "dropId">, drops: Drop[], now = Date.now()) => {
  const drop = dropOf(p, drops);
  return drop !== null && Date.parse(drop.startsAt) > now;
};

// The drop to show off: the next one to open, or the latest one that already has.
export function featuredDrop(drops: Drop[], catalog: CatalogItem[]) {
  const all = drops
    .map((drop) => ({ drop, item: catalog.find((p) => p.opensAt === drop.startsAt) }))
    .filter((d): d is { drop: Drop; item: CatalogItem } => Boolean(d.item))
    .sort((a, b) => Date.parse(a.drop.startsAt) - Date.parse(b.drop.startsAt));
  return all.find((d) => d.item.locked) ?? all.at(-1) ?? null;
}
