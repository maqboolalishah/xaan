import type { Metadata } from "next";
import Link from "next/link";
import { OrderList } from "@/components/admin/order-list";
import { Card } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { data } from "@/lib/data";
import { ORDER_STATUSES } from "@/lib/types";

export const metadata: Metadata = { title: "Orders" };
export default async function Orders({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await requireAdmin();
  const { status } = await searchParams;
  const all = await data.adminListOrders();
  const list = status ? all.filter((o) => o.status === status) : all;
  return (
    <>
      <h1 className="display mb-6 text-5xl md:text-6xl">Orders</h1>
      <nav aria-label="Order status" className="mb-5 flex gap-2 overflow-x-auto">
        {[undefined, ...ORDER_STATUSES].map((s) => <Link key={s ?? "all"} href={s ? `/admin/orders?status=${s}` : "/admin/orders"} aria-current={s === status ? "true" : undefined} className={`flex h-11 items-center gap-2 rounded-full px-4 text-[15px] font-semibold capitalize ${s === status ? "bg-choc text-white" : "bg-white hover:bg-lime"}`}>{s ?? "All"} <span className="font-normal">{s ? all.filter((o) => o.status === s).length : all.length}</span></Link>)}
      </nav>
      <Card>{list.length ? <OrderList orders={list} /> : <p>{status ? `No ${status} orders.` : "No orders yet."}</p>}</Card>
    </>
  );
}
