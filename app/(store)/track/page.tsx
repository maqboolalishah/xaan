import type { Metadata } from "next";
import { TrackForm } from "@/components/store/track-form";

export const metadata: Metadata = { title: "Track an order", alternates: { canonical: "/track" } };
export default function Page() {
  return <div className="wrap min-h-[70svh] pt-6 pb-20 md:pt-10"><h1 className="display text-7xl md:text-[10rem]">Where&apos;s my bag?</h1><p className="mt-4 mb-8 text-lg">Use the order number and the phone number you ordered with.</p><TrackForm /></div>;
}
