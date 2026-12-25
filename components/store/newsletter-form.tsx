"use client";

import { useState, useTransition } from "react";
import { subscribe } from "@/app/actions/store";

export function NewsletterForm({ source = "newsletter", label = "Tell me first", dark = false }: { source?: string; label?: string; dark?: boolean }) {
  const [state, setState] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, start] = useTransition();
  if (state?.ok) return <p role="status" className="display text-3xl">{state.text}</p>;
  return (
    <form
      noValidate
      className="w-full max-w-lg"
      onSubmit={(e) => {
        e.preventDefault();
        const email = String(new FormData(e.currentTarget).get("email"));
        start(async () => {
          const r = await subscribe(email, source).catch(() => ({ ok: false as const, error: "That didn't go through. Try again." }));
          setState(r.ok ? { ok: true, text: "You're on the list." } : { ok: false, text: r.error });
        });
      }}
    >
      <div className="flex flex-col gap-2 sm:flex-row">
        <input name="email" type="email" autoComplete="email" aria-label="Email address" placeholder="you@email.com" aria-invalid={state ? true : undefined} aria-describedby={state ? `${source}-err` : undefined} className="field h-14 rounded-full px-6" />
        <button disabled={busy} className={`btn ${dark ? "bg-lime text-choc" : "bg-choc text-white"}`}>{busy ? "One sec" : label}</button>
      </div>
      {state ? <p id={`${source}-err`} role="alert" className="mt-2 px-6 text-sm font-semibold">{state.text}</p> : null}
    </form>
  );
}
