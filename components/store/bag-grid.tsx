import Image from "next/image";
import Link from "next/link";
import type { CatalogItem } from "@/lib/catalog";
import { ProductCard } from "./product-card";

// Close-ups that fill the grid while the shop has a single bag. Keyed by product id.
const DETAILS: Record<string, [photo: string, title: string][]> = {
  night: [["logo", "Rep it"], ["top-handle", "Grab it"], ["inside", "Stuff it"], ["back-pocket", "Hide it"]],
};

export function BagGrid({ bags }: { bags: CatalogItem[] }) {
  const details = bags.length === 1 ? (DETAILS[bags[0].id] ?? []) : [];
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-8 md:gap-x-5 lg:grid-cols-4">
      {bags.map((p, i) => <div key={p.id} className={i === 0 ? "col-span-2 lg:row-span-2" : ""}><ProductCard item={p} big={i === 0} /></div>)}
      {details.map(([photo, title]) => (
        <Link key={photo} href={`/product/${bags[0].slug}`} className="group block">
          <span className="relative block aspect-square overflow-hidden rounded-3xl">
            <Image src={`/details/${photo}.webp`} alt="" fill sizes="(min-width: 1024px) 25vw, 50vw" className="object-cover transition-transform duration-700 ease-out group-hover:scale-105" />
          </span>
          <span className="mt-3 block font-semibold">{title}</span>
        </Link>
      ))}
    </div>
  );
}
