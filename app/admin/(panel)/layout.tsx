import { AdminNav } from "@/components/admin/nav";
import { requireAdmin } from "@/lib/auth";
import { data } from "@/lib/data";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const fresh = (await data.adminListOrders()).filter((o) => o.status === "new").length;
  return (
    <div className="min-h-svh bg-milk lg:grid lg:grid-cols-[15rem_1fr]">
      <AdminNav fresh={fresh} />
      <main className="min-w-0 px-4 py-6 md:px-10 md:py-10">{children}</main>
    </div>
  );
}
