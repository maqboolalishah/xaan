import type { OrderStatus } from "@/lib/types";

const look: Record<OrderStatus, string> = { new: "bg-lime", confirmed: "bg-[#ead9cc]", shipped: "bg-cocoa text-white", delivered: "bg-choc text-white", cancelled: "bg-white line-through ring-1 ring-choc/40" };
export const Status = ({ status }: { status: OrderStatus }) => <span className={`inline-block rounded-full px-3 py-1 text-sm font-semibold capitalize ${look[status]}`}>{status}</span>;
