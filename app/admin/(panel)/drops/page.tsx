import type { Metadata } from "next";
import { DropForm } from "@/components/admin/drop-form";
import { Card } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { data } from "@/lib/data";

export const metadata: Metadata = { title: "Drops" };
export default async function Drops() {
  await requireAdmin();
  const [drops, products] = await Promise.all([data.listDrops(), data.adminListProducts()]);
  return (
    <>
      <h1 className="display text-5xl md:text-6xl">Drops</h1>
      <p className="mt-2 mb-6 max-w-xl">A drop shows a countdown in the shop and opens by itself. Make the drop here, then pick it on each product&apos;s page.</p>
      <div className="grid items-start gap-5 xl:grid-cols-2">
        {drops.map((d) => <Card key={JSON.stringify(d)} title={d.name}><DropForm drop={d} products={products.filter((p) => p.dropId === d.id).map((p) => p.name)} /></Card>)}
        <Card title="Plan a new drop" key={`new-${drops.length}`}><DropForm drop={null} products={[]} /></Card>
      </div>
    </>
  );
}
