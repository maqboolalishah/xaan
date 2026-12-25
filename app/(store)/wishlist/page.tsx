import type { Metadata } from "next";
import { Wishlist } from "@/components/store/wishlist";

export const metadata: Metadata = { title: "Wishlist", robots: { index: false } };
export default function Page() {
  return <div className="wrap min-h-[70svh] pt-6 pb-20 md:pt-10"><h1 className="display mb-10 text-7xl md:text-[10rem]">Wishlist</h1><Wishlist /></div>;
}
