"use client";

import { ArrowLeft, ImagePlus, Plus, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteProduct, saveProduct } from "@/app/actions/admin";
import { dateTime } from "@/lib/format";
import { CATEGORIES, MOODS, type Drop, type Product } from "@/lib/types";
import { Photo } from "../ui/photo";
import { Card, ConfirmButton, Field, Message } from "./ui";

interface ColourRow { key: string; id: string; name: string; hex: string; stock: string; stockWas: number; photos: string[]; busy: number }
const blank = (): ColourRow => ({ key: crypto.randomUUID(), id: "", name: "", hex: "#4a281a", stock: "0", stockWas: 0, photos: [], busy: 0 });

export function ProductForm({ product: p, drops }: { product: Product | null; drops: Drop[] }) {
  const router = useRouter();
  const [saving, start] = useTransition();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [f, setF] = useState({
    name: p?.name ?? "", tagline: p?.tagline ?? "", description: p?.description ?? "", category: p?.category ?? "tote", moods: (p?.moods ?? []) as string[],
    price: p ? String(p.price) : "", compareAt: p?.compareAt ? String(p.compareAt) : "", details: p?.details.join("\n") ?? "", size: p?.size ?? "", litres: p?.litres ? String(p.litres) : "",
    fitsLaptop: p?.fitsLaptop ?? false, dropId: p?.dropId ?? "", live: p?.status === "live",
  });
  const [colours, setColours] = useState<ColourRow[]>(() => p ? p.colours.map((c) => ({ ...c, key: c.id, stock: String(c.stock), stockWas: c.stock, busy: 0 })) : [{ ...blank(), key: "first" }]);
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF((x) => ({ ...x, [k]: e.target.value }));
  const edit = (key: string, change: (c: ColourRow) => Partial<ColourRow>) => setColours((cs) => cs.map((c) => (c.key === key ? { ...c, ...change(c) } : c)));
  const uploading = colours.some((c) => c.busy > 0);
  const num = (v: string) => (v.trim() === "" ? NaN : Number(v));

  async function upload(key: string, files: File[]) {
    setMsg(null);
    edit(key, (c) => ({ busy: c.busy + files.length }));
    for (const file of files) {
      try {
        const r = await fetch("/api/admin/upload", { method: "POST", body: file });
        const out = await r.json().catch(() => ({ error: "The upload failed. Try again." }));
        if (r.ok) edit(key, (c) => ({ photos: [...c.photos, out.path] }));
        else setMsg({ ok: false, text: `${file.name}: ${out.error}` });
      } catch {
        setMsg({ ok: false, text: `${file.name} didn't upload. Check your connection and try again.` });
      }
      edit(key, (c) => ({ busy: c.busy - 1 }));
    }
  }

  const save = () =>
    start(async () => {
      if (!Number.isFinite(num(f.price))) return setMsg({ ok: false, text: "Set a price." });
      if (colours.some((c) => !Number.isFinite(num(c.stock)))) return setMsg({ ok: false, text: "Set the stock for every colour. Use 0 for none." });
      const r = await saveProduct({
        ...f, price: num(f.price), compareAt: f.compareAt.trim() ? num(f.compareAt) : null, litres: f.litres.trim() ? num(f.litres) : 0, dropId: f.dropId || null, status: f.live ? "live" : "draft",
        details: f.details.split("\n").map((d) => d.trim()).filter(Boolean),
        colours: colours.map(({ id, name, hex, stock, stockWas, photos }) => ({ id, name, hex, stock: num(stock), stockWas, photos })),
      }, p?.id ?? null).catch(() => ({ ok: false as const, error: "That didn't save. Check your connection and try again." }));
      if (!r.ok) return setMsg({ ok: false, text: r.error });
      if (p) router.refresh();
      router.push("/admin/products");
    });

  return (
    <form onSubmit={(e) => { e.preventDefault(); save(); }}>
      <Link href="/admin/products" className="inline-block py-2 text-[15px] underline underline-offset-4">All products</Link>
      <h1 className="display mb-6 text-5xl md:text-6xl">{p ? p.name : "New product"}</h1>
      <div className="grid items-start gap-5 xl:grid-cols-[1.7fr_1fr]">
        <div className="grid gap-5">
          <Card title="The basics">
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Name"><input required value={f.name} onChange={set("name")} maxLength={80} placeholder="The Weave" className="field" /></Field>
              <Field label="Type"><select value={f.category} onChange={set("category")} className="field">{CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
              <Field label="One-liner" className="md:col-span-2"><input value={f.tagline} onChange={set("tagline")} maxLength={140} placeholder="Big, slouchy and impossible to lose at a party." className="field" /></Field>
              <Field label="Description" className="md:col-span-2"><textarea value={f.description} onChange={set("description")} rows={4} maxLength={2000} className="field h-auto py-3" /></Field>
              <Field label="What you get" hint="One thing per line." className="md:col-span-2"><textarea value={f.details} onChange={set("details")} rows={4} className="field h-auto py-3" /></Field>
            </div>
          </Card>

          {colours.map((c, i) => (
            <Card key={c.key} title={c.name || `Colour ${i + 1}`}>
              <div className="grid grid-cols-[auto_1fr] items-end gap-4 md:grid-cols-[auto_1fr_9rem_auto]">
                <Field label="Shade"><input type="color" value={c.hex} onChange={(e) => edit(c.key, () => ({ hex: e.target.value }))} className="h-13 w-16 cursor-pointer rounded-xl border-[1.5px] border-choc/45 bg-white p-1" /></Field>
                <Field label="Colour name"><input required value={c.name} onChange={(e) => edit(c.key, () => ({ name: e.target.value }))} maxLength={40} placeholder="Dark Cocoa" className="field" /></Field>
                <Field label="In stock"><input type="number" min={0} step={1} value={c.stock} onChange={(e) => edit(c.key, () => ({ stock: e.target.value }))} className="field" /></Field>
                {colours.length > 1 ? <button type="button" onClick={() => setColours((cs) => cs.filter((x) => x.key !== c.key))} className="h-13 px-2 text-[15px] font-semibold text-[#a3261c] underline underline-offset-4">Remove colour</button> : null}
              </div>
              <ul className="mt-5 flex flex-wrap gap-3" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); const files = [...e.dataTransfer.files]; if (files.length) upload(c.key, files); }}>
                {c.photos.map((src, n) => (
                  <li key={src} className="relative">
                    <span className="relative block size-32 overflow-hidden rounded-xl bg-milk"><Photo src={src} alt={`${c.name || "Colour"} photo ${n + 1}`} sizes="128px" pad="p-2" /></span>
                    {n === 0 ? <span className="absolute bottom-1.5 left-1.5 rounded-full bg-lime px-2.5 py-0.5 text-xs font-semibold">Cover</span> : <button type="button" aria-label={`Move photo ${n + 1} earlier`} onClick={() => edit(c.key, (x) => { const ph = [...x.photos]; [ph[n - 1], ph[n]] = [ph[n], ph[n - 1]]; return { photos: ph }; })} className="absolute bottom-1 left-1 grid size-9 place-items-center rounded-full bg-white shadow"><ArrowLeft size={16} /></button>}
                    <button type="button" aria-label={`Remove photo ${n + 1}`} onClick={() => edit(c.key, (x) => ({ photos: x.photos.filter((y) => y !== src) }))} className="absolute top-1 right-1 grid size-9 place-items-center rounded-full bg-white shadow"><X size={16} /></button>
                  </li>
                ))}
                <li>
                  <label className="grid size-32 cursor-pointer place-items-center rounded-xl border-2 border-dashed border-choc/50 p-2 text-center text-sm font-semibold transition-colors focus-within:outline-2 hover:bg-lime">
                    <span className="flex flex-col items-center gap-1.5"><ImagePlus size={22} />{c.busy ? `Uploading ${c.busy}` : "Add photos"}</span>
                    <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple className="sr-only" onChange={(e) => { const files = [...(e.target.files ?? [])]; e.target.value = ""; if (files.length) upload(c.key, files); }} />
                  </label>
                </li>
              </ul>
              {i === 0 ? <p className="mt-3 text-sm">PNG photos with a transparent background look best: the bag floats on a coloured stage, like the samples. Ordinary photos fill the frame.</p> : null}
            </Card>
          ))}
          <button type="button" onClick={() => setColours((c) => [...c, blank()])} className="btn border-[1.5px] border-choc bg-transparent hover:bg-lime"><Plus size={18} />Add another colour</button>
        </div>

        <div className="grid gap-5 xl:sticky xl:top-6">
          <Card>
            <label className="flex min-h-11 cursor-pointer items-center justify-between gap-4 font-semibold">Show in the shop<input type="checkbox" role="switch" checked={f.live} onChange={(e) => setF((x) => ({ ...x, live: e.target.checked }))} className="size-6 accent-choc" /></label>
            <div className="mt-4 grid gap-3"><Message state={msg} /><button disabled={saving || uploading} className="btn bg-choc text-white">{uploading ? "Waiting for photos" : saving ? "Saving" : p ? "Save changes" : "Save product"}</button></div>
          </Card>
          <Card title="Price">
            <div className="grid grid-cols-2 gap-4">
              <Field label="Price, Rs"><input required type="number" min={1} step={1} value={f.price} onChange={set("price")} className="field" /></Field>
              <Field label="Old price" hint="Shown crossed out."><input type="number" min={0} step={1} value={f.compareAt} onChange={set("compareAt")} className="field" /></Field>
            </div>
          </Card>
          <Card title="Drop">
            <Field label="Part of a drop" hint="It can't be bought until the drop opens."><select value={f.dropId} onChange={set("dropId")} className="field"><option value="">No, sell it normally</option>{drops.map((d) => <option key={d.id} value={d.id}>{d.name}, {dateTime(d.startsAt)}</option>)}</select></Field>
          </Card>
          {f.category !== "charm" ? (
            <Card title="Fit">
              <div className="grid gap-4">
                <div className="grid grid-cols-2 gap-4"><Field label="Size"><input value={f.size} onChange={set("size")} placeholder="42 × 30 × 14 cm" className="field" /></Field><Field label="Holds, litres"><input type="number" min={0} step={0.5} value={f.litres} onChange={set("litres")} className="field" /></Field></div>
                <label className="flex min-h-11 items-center gap-3 font-semibold"><input type="checkbox" checked={f.fitsLaptop} onChange={(e) => setF((x) => ({ ...x, fitsLaptop: e.target.checked }))} className="size-5 accent-choc" />Fits a 14 inch laptop</label>
                <fieldset><legend className="mb-2 text-[15px] font-semibold">Good for</legend><div className="flex flex-wrap gap-2">{MOODS.map((m) => { const on = f.moods.includes(m.id); return <button key={m.id} type="button" aria-pressed={on} onClick={() => setF((x) => ({ ...x, moods: on ? x.moods.filter((y) => y !== m.id) : [...x.moods, m.id] }))} className={`h-11 rounded-full px-4 text-[15px] font-semibold ${on ? "bg-choc text-white" : "bg-milk hover:bg-lime"}`}>{m.name}</button>; })}</div></fieldset>
              </div>
            </Card>
          ) : null}
          {p ? <Card><ConfirmButton label="Delete this product" sure={`Delete ${p.name}? This can't be undone.`} action={() => deleteProduct(p.id)} /></Card> : null}
        </div>
      </div>
    </form>
  );
}
