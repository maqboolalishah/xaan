import Image from "next/image";
import Link from "next/link";
import type { CatalogItem } from "@/lib/catalog";
import type { LOOKS } from "@/lib/looks";

export function Look({ look, catalog, sizes, className = "aspect-[3/4]", eager = false }: { look: (typeof LOOKS)[number]; catalog: CatalogItem[]; sizes: string; className?: string; eager?: boolean }) {
  const item = catalog.find((p) => p.slug === look.slug);
  return (
    <figure className={`group relative overflow-hidden rounded-3xl bg-milk ${className}`}>
      <Image src={`/lookbook/${look.photo}.webp`} alt={look.alt} fill preload={eager} sizes={sizes} style={{ objectPosition: look.at }} className="object-cover transition-transform duration-1000 ease-out group-hover:scale-105" />
      <div className="absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-choc/80 to-transparent" />
      <figcaption className="absolute top-5 left-5 text-white md:top-6 md:left-6"><span className="display block text-3xl md:text-4xl">{look.title}</span></figcaption>
      {item ? <Link href={`/product/${item.slug}`} aria-label={`${look.title}: shop ${item.name}`} className="absolute inset-0 rounded-3xl outline-offset-[-6px]" /> : null}
    </figure>
  );
}
