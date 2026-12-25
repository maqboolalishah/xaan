import Link from "next/link";
import { dateTime, rs } from "@/lib/format";
import type { Order } from "@/lib/types";
import { Status } from "./status";

export function OrderList({ orders }: { orders: Order[] }) {
  return (
    <ul className="divide-y divide-choc/15">
      {orders.map((o) => (
        <li key={o.id}>
          <Link href={`/admin/orders/${o.id}`} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 rounded-lg py-4 hover:bg-milk md:grid-cols-[6rem_1.4fr_1fr_7rem_7rem] md:px-2">
            <b>{o.number}</b>
            <span className="justify-self-end md:order-last"><Status status={o.status} /></span>
            <span className="truncate">{o.customer.name}, {o.customer.city}</span>
            <span className="justify-self-end font-semibold md:order-4">{rs(o.total)}</span>
            <span className="col-span-2 text-sm md:col-span-1">{dateTime(o.createdAt)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
