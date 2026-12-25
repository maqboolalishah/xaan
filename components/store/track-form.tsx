"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { trackOrder } from "@/app/actions/store";

export function TrackForm() {
  const router = useRouter();
  const [busy, start] = useTransition();
  const [error, setError] = useState("");
  return (
    <form className="grid max-w-md gap-4" onSubmit={(e) => {
      e.preventDefault();
      const f = new FormData(e.currentTarget);
      setError("");
      start(async () => {
        const r = await trackOrder(String(f.get("number")), String(f.get("phone"))).catch(() => ({ ok: false as const, error: "That didn't go through. Try again." }));
        if (r.ok) router.push(`/order/${r.token}`);
        else setError(r.error);
      });
    }}>
      <label><span className="mb-1.5 block font-semibold">Order number</span><input name="number" required placeholder="XN-1001" className="field" /></label>
      <label><span className="mb-1.5 block font-semibold">Phone</span><input name="phone" type="tel" autoComplete="tel" required placeholder="0300 1234567" className="field" /></label>
      {error ? <p role="alert" className="font-semibold text-[#a3261c]">{error}</p> : null}
      <button disabled={busy} className="btn bg-choc text-white">{busy ? "Looking" : "Find my order"}</button>
    </form>
  );
}
