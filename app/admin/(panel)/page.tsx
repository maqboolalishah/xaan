import Link from "next/link";
import { OrderList } from "@/components/admin/order-list";
import { Card } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { data } from "@/lib/data";
import { rs } from "@/lib/format";

export default async function AdminHome() {
  await requireAdmin();
  const [orders, products, s, subs] = await Promise.all([data.adminListOrders(), data.adminListProducts(), data.getSettings(), data.adminListSubscribers()]);
  const good = orders.filter((o) => o.status !== "cancelled");
  // eslint-disable-next-line react-hooks/purity -- server component, runs once per request
  const month = good.filter((o) => Date.parse(o.createdAt) > Date.now() - 30 * 86_400_000);
  const low = products.filter((p) => p.status === "live").flatMap((p) => p.colours.filter((c) => c.stock <= 3).map((c) => ({ p, c }))).sort((a, b) => a.c.stock - b.c.stock);
  const todo = [
    !s.whatsapp && !s.email && ["Add your WhatsApp or email, so customers can reach you", "/admin/settings"],
    !s.bankDetails && ["Add bank details to offer bank transfer", "/admin/settings"],
    !s.instagram && ["Add your Instagram", "/admin/settings"],
  ].filter((x): x is string[] => Boolean(x));
  return (
    <>
      <h1 className="display mb-6 text-5xl md:text-6xl">Hey, boss</h1>
      <dl className="mb-5 grid grid-cols-2 gap-3 xl:grid-cols-4 md:gap-5">
        {[["Sales, last 30 days", rs(month.reduce((n, o) => n + o.total, 0))], ["Orders, last 30 days", month.length], ["Waiting for you", orders.filter((o) => o.status === "new").length], ["On the email list", subs.length]].map(([k, v]) => <div key={k} className="flex flex-col-reverse justify-end rounded-2xl bg-white p-5 md:p-6"><dd className="display text-3xl md:text-5xl">{v}</dd><dt className="mb-2 text-[15px]">{k}</dt></div>)}
      </dl>
      <div className="grid items-start gap-5 xl:grid-cols-[1.7fr_1fr]">
        <Card title="Latest orders">{orders.length ? <><OrderList orders={orders.slice(0, 6)} /><Link href="/admin/orders" className="mt-3 inline-block py-2 font-semibold underline underline-offset-4">All orders</Link></> : <p>No orders yet. They show up here the moment someone checks out.</p>}</Card>
        <div className="grid gap-5">
          <Card title="Running low">{low.length ? <ul className="grid gap-1">{low.slice(0, 8).map(({ p, c }) => <li key={p.id + c.id}><Link href={`/admin/products/${p.id}`} className="flex min-h-10 items-center justify-between gap-3 hover:underline"><span>{p.name}, {c.name}</span><b>{c.stock ? `${c.stock} left` : "Sold out"}</b></Link></li>)}</ul> : <p>Everything is well stocked.</p>}</Card>
          {todo.length ? <Card title="Finish setting up"><ul className="grid gap-1">{todo.map(([t, h]) => <li key={t}><Link href={h} className="block py-2 underline underline-offset-4">{t}</Link></li>)}</ul></Card> : null}
        </div>
      </div>
    </>
  );
}
