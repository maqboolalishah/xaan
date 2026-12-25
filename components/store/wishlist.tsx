"use client";

import Link from "next/link";
import { ProductCard } from "./product-card";
import { useShop } from "./shop-provider";

export function Wishlist() {
  const { catalog, wishlist } = useShop();
  const items = catalog.filter((p) => wishlist.includes(p.id));
  if (!items.length) return <><p className="max-w-md text-lg">Nothing saved yet. Tap the heart on any bag and it waits for you here, on this device.</p><Link href="/shop" className="btn mt-6 bg-lime">Find something to love</Link></>;
  return <div className="grid grid-cols-2 gap-x-3 gap-y-8 md:gap-x-5 lg:grid-cols-4">{items.map((p) => <ProductCard key={p.id} item={p} />)}</div>;
}
