import Image from "next/image";
import Link from "next/link";
import type { CatalogItem } from "@/lib/catalog";
import type { LOOKS } from "@/lib/looks";

export function Look({ look, catalog, sizes, className = "", bagAt = "right-[4%] bottom-[2%] w-[58%]", eager = false }: { look: (typeof LOOKS)[number]; catalog: CatalogItem[]; sizes: string; className?: string; bagAt?: string; eager?: boolean }) {
  const item = catalog.find((p) => p.slug === look.slug) ?? catalog.find((p) => p.category !== "charm" && !p.locked);
  const colour = item?.colours.find((c) => c.id === look.colour) ?? item?.colours[0];
  return (
    <figure className={`group relative overflow-hidden rounded-3xl ${className}`}>
      <div className="absolute inset-0">
        <Image src={`/lookbook/${look.photo}.webp`} alt={look.alt} fill preload={eager} sizes={sizes} className="object-cover transition-transform duration-1000 ease-out group-hover:scale-105" />
        <div className="absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-choc/80 to-transparent" />
      </div>
      <figcaption className="absolute top-5 left-5 text-white md:top-6 md:left-6"><span className="display block text-3xl md:text-4xl">{look.title}</span></figcaption>
      {item && colour ? (
        <Link href={`/product/${item.slug}?colour=${colour.id}`} aria-label={`Shop ${item.name} in ${colour.name}`} className={`absolute block aspect-square transition-transform duration-700 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:-rotate-6 ${bagAt}`}>
          <Image src={colour.photo} alt="" fill sizes="(min-width: 768px) 25vw, 50vw" className="object-contain object-bottom drop-shadow-[0_18px_20px_rgb(42_22_16/0.45)]" />
        </Link>
      ) : null}
    </figure>
  );
}
