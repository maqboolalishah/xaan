"use client";

import { useState, useTransition, type ReactNode } from "react";

export const Card = ({ title, children, className = "" }: { title?: string; children: ReactNode; className?: string }) => (
  <section className={`rounded-2xl bg-white p-5 md:p-6 ${className}`}>{title ? <h2 className="mb-4 text-lg font-semibold">{title}</h2> : null}{children}</section>
);
export const Field = ({ label, hint, children, className = "" }: { label: string; hint?: string; children: ReactNode; className?: string }) => (
  <label className={`block ${className}`}><span className="mb-1.5 block text-[15px] font-semibold">{label}</span>{children}{hint ? <span className="mt-1 block text-sm">{hint}</span> : null}</label>
);
export function Message({ state }: { state: { ok: boolean; text: string } | null }) {
  return state ? <p role={state.ok ? "status" : "alert"} className={`rounded-xl px-4 py-3 text-[15px] font-semibold ${state.ok ? "bg-lime" : "bg-[#a3261c] text-white"}`}>{state.text}</p> : null;
}
// Asks once more before doing something that can't be undone.
export function ConfirmButton({ label, sure, action }: { label: string; sure: string; action: () => Promise<unknown> }) {
  const [ask, setAsk] = useState(false);
  const [busy, start] = useTransition();
  if (!ask) return <button type="button" onClick={() => setAsk(true)} className="h-11 px-2 text-[15px] font-semibold text-[#a3261c] underline underline-offset-4">{label}</button>;
  return (
    <span className="flex flex-wrap items-center gap-3 text-[15px]">
      {sure}
      <button type="button" disabled={busy} onClick={() => start(async () => { await action(); setAsk(false); })} className="btn h-11 bg-[#a3261c] px-5 text-white">{busy ? "Deleting" : "Yes, delete"}</button>
      <button type="button" autoFocus onClick={() => setAsk(false)} className="h-11 px-2 font-semibold underline underline-offset-4">Keep it</button>
    </span>
  );
}
