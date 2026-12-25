"use client";

import { useOptimistic, useState, useTransition } from "react";
import { updateOrder } from "@/app/actions/admin";
import { ORDER_STATUSES, type OrderStatus } from "@/lib/types";
import { Message } from "./ui";

export function OrderControls({ id, ...saved }: { id: string; status: OrderStatus; paid: boolean }) {
  const [{ status, paid }, show] = useOptimistic(saved, (now, c: { status?: OrderStatus; paid?: boolean }) => ({ ...now, ...c })); // instant, undone if saving fails
  const [busy, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const change = (c: { status?: OrderStatus; paid?: boolean }) => start(async () => {
    show(c);
    const r = await updateOrder(id, c).catch(() => ({ ok: false as const, error: "That didn't save. Try again." }));
    setError(r.ok ? null : r.error);
  });
  return (
    <div className="grid gap-4" aria-busy={busy}>
      <div className="grid gap-2">
        {ORDER_STATUSES.map((s) => <button key={s} disabled={busy} aria-pressed={s === status} onClick={() => s !== status && change({ status: s })} className={`h-12 rounded-xl px-4 text-left font-semibold capitalize transition-colors ${s === status ? "bg-choc text-white" : "bg-milk hover:bg-lime"}`}>{s}</button>)}
      </div>
      <label className="flex min-h-11 items-center gap-3 font-semibold"><input type="checkbox" checked={paid} disabled={busy} onChange={(e) => change({ paid: e.target.checked })} className="size-5 accent-choc" />Payment received</label>
      {error ? <Message state={{ ok: false, text: error }} /> : null}
      <p className="text-sm">Cancelling puts the bags back in stock.</p>
    </div>
  );
}
