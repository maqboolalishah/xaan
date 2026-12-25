"use client";

import { useState, useTransition } from "react";
import { deleteDrop, saveDrop } from "@/app/actions/admin";
import type { Drop } from "@/lib/types";
import { ConfirmButton, Field, Message } from "./ui";

// Times are entered and shown in Pakistan time (UTC+5, no daylight saving).
const toInput = (iso: string) => new Date(Date.parse(iso) + 5 * 3_600_000).toISOString().slice(0, 16);
const fromInput = (v: string) => (v ? new Date(`${v}:00+05:00`).toISOString() : "");

export function DropForm({ drop, products }: { drop: Drop | null; products: string[] }) {
  const [busy, start] = useTransition();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  return (
    <form className="grid gap-4" onSubmit={(e) => {
      e.preventDefault();
      const f = new FormData(e.currentTarget);
      start(async () => {
        const r = await saveDrop({ name: f.get("name"), blurb: f.get("blurb"), startsAt: fromInput(String(f.get("startsAt"))) }, drop?.id ?? null).catch(() => ({ ok: false as const, error: "That didn't save. Try again." }));
        setMsg(r.ok ? { ok: true, text: "Saved." } : { ok: false, text: r.error });
      });
    }}>
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Name"><input name="name" required defaultValue={drop?.name} maxLength={60} placeholder="After Dark" className="field" /></Field>
        <Field label="Opens, Pakistan time"><input name="startsAt" type="datetime-local" required defaultValue={drop ? toInput(drop.startsAt) : ""} className="field" /></Field>
      </div>
      <Field label="A line about it"><textarea name="blurb" rows={2} defaultValue={drop?.blurb} maxLength={300} className="field h-auto py-3" /></Field>
      {drop ? <p className="text-[15px]">{products.length ? `In this drop: ${products.join(", ")}.` : "No products yet, so the shop doesn't show it."}</p> : null}
      <Message state={msg} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button disabled={busy} className="btn h-12 bg-choc text-white">{busy ? "Saving" : drop ? "Save drop" : "Create drop"}</button>
        {drop ? <ConfirmButton label="Delete drop" sure={products.length ? "Delete it? Its products become drafts." : "Delete it?"} action={() => deleteDrop(drop.id)} /> : null}
      </div>
    </form>
  );
}
