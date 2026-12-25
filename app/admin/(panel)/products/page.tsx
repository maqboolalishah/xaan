import type { Metadata } from "next";
import Link from "next/link";
import { Photo } from "@/components/ui/photo";
import { requireAdmin } from "@/lib/auth";
import { data } from "@/lib/data";
import { isLocked } from "@/lib/drops";
import { rs } from "@/lib/format";
import { CATEGORIES } from "@/lib/types";

export const metadata: Metadata = { title: "Products" };
export default async function Products() {
  await requireAdmin();
  const [products, drops] = await Promise.all([data.adminListProducts(), data.listDrops()]);
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4"><h1 className="display text-5xl md:text-6xl">Products</h1><Link href="/admin/products/new" className="btn bg-lime">Add a product</Link></div>
      <ul className="grid gap-3 sm:grid-cols-2 md:gap-5 xl:grid-cols-3">
        {products.map((p) => { const stock = p.colours.reduce((n, c) => n + c.stock, 0); return (
          <li key={p.id}>
            <Link href={`/admin/products/${p.id}`} className="flex gap-4 rounded-2xl bg-white p-3 transition-shadow hover:shadow-[0_10px_30px_-14px_rgb(42_22_16/0.5)]">
              <span className="relative size-28 shrink-0 overflow-hidden rounded-xl bg-milk"><Photo src={p.colours[0]?.photos[0]} alt="" sizes="112px" /></span>
              <span className="flex min-w-0 flex-1 flex-col justify-between py-1">
                <span><b className="block truncate text-lg">{p.name}</b><span className="text-[15px]">{CATEGORIES.find((c) => c.id === p.category)?.name}, {rs(p.price)}</span></span>
                <span className="flex items-center justify-between gap-2 text-sm"><span className={stock <= 3 ? "font-semibold text-[#a3261c]" : ""}>{stock} in stock</span><span className={`rounded-full px-3 py-1 font-semibold ${p.status === "draft" ? "bg-milk" : isLocked(p, drops) ? "bg-cocoa text-white" : "bg-lime"}`}>{p.status === "draft" ? "Draft" : isLocked(p, drops) ? "In a drop" : "Live"}</span></span>
              </span>
            </Link>
          </li>
        ); })}
      </ul>
      {!products.length ? <p className="rounded-2xl bg-white p-6">Your shop is empty. Add your first bag.</p> : null}
    </>
  );
}
