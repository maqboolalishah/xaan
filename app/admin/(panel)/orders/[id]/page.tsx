import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { OrderControls } from "@/components/admin/order-controls";
import { Card } from "@/components/admin/ui";
import { Photo } from "@/components/ui/photo";
import { requireAdmin } from "@/lib/auth";
import { data } from "@/lib/data";
import { dateTime, rs } from "@/lib/format";

export const metadata: Metadata = { title: "Order" };
export default async function OrderDetail({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const o = await data.adminGetOrder((await params).id);
  if (!o) notFound();
  const c = o.customer;
  const wa = c.phone.replace(/\D/g, "").replace(/^0/, "92");
  return (
    <>
      <Link href="/admin/orders" className="inline-block py-2 text-[15px] underline underline-offset-4">All orders</Link>
      <h1 className="display mb-1 text-5xl md:text-6xl">{o.number}</h1>
      <p className="mb-6">{dateTime(o.createdAt)}, {o.payment === "cod" ? "cash on delivery" : "bank transfer"}</p>
      <div className="grid items-start gap-5 xl:grid-cols-[1.5fr_1fr]">
        <Card title="Items">
          <ul className="grid gap-4">{o.items.map((i) => <li key={i.productId + i.colourId} className="flex items-center gap-4"><span className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-milk"><Photo src={i.photo} alt="" sizes="64px" /></span><span className="flex-1"><b className="block">{i.name}</b>{i.colour}, {i.qty} × {rs(i.price)}</span><b>{rs(i.qty * i.price)}</b></li>)}</ul>
          <dl className="mt-5 grid gap-1.5 border-t border-choc/15 pt-4"><div className="flex justify-between"><dt>Subtotal</dt><dd>{rs(o.subtotal)}</dd></div><div className="flex justify-between"><dt>Delivery</dt><dd>{o.shipping ? rs(o.shipping) : "Free"}</dd></div><div className="flex justify-between text-lg font-semibold"><dt>Total</dt><dd>{rs(o.total)}</dd></div></dl>
        </Card>
        <div className="grid gap-5">
          <Card title="Progress"><OrderControls id={o.id} status={o.status} paid={o.paid} /></Card>
          <Card title="Customer"><address className="leading-relaxed not-italic"><b>{c.name}</b><br />{c.address}<br />{c.city}<br /><a href={`tel:${c.phone}`} className="underline underline-offset-4">{c.phone}</a>{c.email ? <><br /><a href={`mailto:${c.email}`} className="underline underline-offset-4">{c.email}</a></> : null}</address>{c.notes ? <p className="mt-3 rounded-xl bg-milk p-3">{c.notes}</p> : null}<a href={`https://wa.me/${wa}?text=${encodeURIComponent(`Hi ${c.name}, it's XAAN about your order ${o.number}.`)}`} target="_blank" rel="noreferrer" className="btn mt-4 h-12 bg-lime">Message on WhatsApp</a></Card>
        </div>
      </div>
    </>
  );
}
