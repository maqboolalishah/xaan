import Image from "next/image";
import { isCutout } from "@/lib/format";

// Fills its (relative) parent. Cut-outs float with room around them; full photos cover the frame.
export function Photo({ src, alt, sizes, className = "", preload, pad = "p-[11%]" }: { src?: string; alt: string; sizes: string; className?: string; preload?: boolean; pad?: string }) {
  if (!src) return null;
  return <Image src={src} alt={alt} fill sizes={sizes} preload={preload} draggable={false} className={`${isCutout(src) ? `object-contain ${pad}` : "object-cover"} ${className}`} />;
}
