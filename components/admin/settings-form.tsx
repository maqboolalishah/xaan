"use client";

import { useState, useTransition } from "react";
import { saveSettings } from "@/app/actions/admin";
import type { Settings } from "@/lib/types";
import { Card, Field, Message } from "./ui";

export function SettingsForm({ settings: s, bags }: { settings: Settings; bags: { id: string; name: string }[] }) {
  const [busy, start] = useTransition();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  return (
    <form className="grid max-w-4xl gap-5" onChange={() => setMsg(null)} onSubmit={(e) => {
      e.preventDefault();
      const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
      start(async () => {
        const r = await saveSettings({ ...f, shippingFee: Number(f.shippingFee), freeShippingOver: Number(f.freeShippingOver), returnDays: Number(f.returnDays), codEnabled: f.codEnabled === "on" }).catch(() => ({ ok: false as const, error: "That didn't save. Try again." }));
        setMsg(r.ok ? { ok: true, text: "Saved. The shop is already updated." } : { ok: false, text: r.error });
      });
    }}>
      <Card title="Homepage"><div className="grid gap-4 md:grid-cols-2">
        <Field label="Big headline"><input name="heroLine" required defaultValue={s.heroLine} maxLength={80} className="field" /></Field>
        <Field label="Bag in the big swipe"><select name="heroProductId" defaultValue={s.heroProductId} className="field">{bags.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select></Field>
        <Field label="Announcement" hint="Leave empty to hide it." className="md:col-span-2"><input name="announcement" defaultValue={s.announcement} maxLength={140} className="field" /></Field>
        <Field label="Sale name" hint="Shown next to the discount on products with an old price." className="md:col-span-2"><input name="saleName" defaultValue={s.saleName ?? ""} maxLength={30} placeholder="New Year sale" className="field" /></Field>
      </div></Card>
      <Card title="Delivery and returns"><div className="grid gap-4 md:grid-cols-2">
        <Field label="Delivery fee, Rs"><input name="shippingFee" type="number" min={0} required defaultValue={s.shippingFee} className="field" /></Field>
        <Field label="Free delivery over, Rs" hint="Use 0 to turn it off."><input name="freeShippingOver" type="number" min={0} required defaultValue={s.freeShippingOver} className="field" /></Field>
        <Field label="Delivery time"><input name="deliveryDays" required defaultValue={s.deliveryDays} className="field" /></Field>
        <Field label="Days to return" hint="Use 0 for no change-of-mind returns."><input name="returnDays" type="number" min={0} required defaultValue={s.returnDays} className="field" /></Field>
      </div></Card>
      <Card title="Payment"><div className="grid gap-4">
        <label className="flex min-h-11 items-center gap-3 font-semibold"><input name="codEnabled" type="checkbox" defaultChecked={s.codEnabled} className="size-5 accent-choc" />Cash on delivery</label>
        <Field label="Bank transfer details" hint="Bank transfer appears at checkout once this is filled in. Customers see it after they order."><textarea name="bankDetails" rows={4} defaultValue={s.bankDetails} maxLength={600} placeholder={"Bank name\nAccount title\nAccount number or IBAN"} className="field h-auto py-3" /></Field>
      </div></Card>
      <Card title="Contact"><div className="grid gap-4 md:grid-cols-2">
        <Field label="WhatsApp" hint="With country code, like 923001234567."><input name="whatsapp" inputMode="tel" defaultValue={s.whatsapp} className="field" /></Field>
        <Field label="Email"><input name="email" type="email" defaultValue={s.email} className="field" /></Field>
        <Field label="Instagram username"><input name="instagram" defaultValue={s.instagram} className="field" /></Field>
        <Field label="TikTok username"><input name="tiktok" defaultValue={s.tiktok} className="field" /></Field>
      </div></Card>
      <div className="sticky bottom-4 flex flex-wrap items-center gap-3"><button disabled={busy} className="btn bg-choc text-white shadow-lg">{busy ? "Saving" : "Save settings"}</button><Message state={msg} /></div>
    </form>
  );
}
