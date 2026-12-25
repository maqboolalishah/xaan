import { AdminNav } from "@/components/admin/nav";
import { requireAdmin } from "@/lib/auth";
import { SHOWCASE, data } from "@/lib/data";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const fresh = (await data.adminListOrders()).filter((o) => o.status === "new").length;
  return (
    <div className="min-h-svh bg-milk lg:grid lg:grid-cols-[15rem_1fr]">
      <AdminNav fresh={fresh} />
      <main className="min-w-0 px-4 py-6 md:px-10 md:py-10">{SHOWCASE ? <p className="mb-6 rounded-2xl bg-choc p-4 font-semibold text-white">Look around, but nothing saves here yet. Connect a database to take orders and edit products on the live site.</p> : null}{children}</main>
    </div>
  );
}
