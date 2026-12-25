import Link from "next/link";
import { ToteShape } from "@/components/wordmark";

export default function NotFound() {
  return (
    <div className="wrap grid min-h-[70svh] items-center gap-10 py-14 md:grid-cols-2">
      <div><h1 className="display text-7xl md:text-9xl">Checked every pocket.</h1><p className="mt-5 mb-7 text-lg">That page isn&apos;t in here. It may have sold out or moved.</p><Link href="/shop" className="btn bg-choc text-white">Shop bags</Link></div>
      <ToteShape className="mx-auto h-72 text-lime md:h-[30rem]" />
    </div>
  );
}
