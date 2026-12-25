import type { Metadata } from "next";
import { SettingsForm } from "@/components/admin/settings-form";
import { requireAdmin } from "@/lib/auth";
import { data } from "@/lib/data";

export const metadata: Metadata = { title: "Settings" };
export default async function SettingsPage() {
  await requireAdmin();
  const [settings, products] = await Promise.all([data.getSettings(), data.listProducts()]);
  return <><h1 className="display mb-6 text-5xl md:text-6xl">Settings</h1><SettingsForm settings={settings} bags={products.filter((p) => p.category !== "charm").map((p) => ({ id: p.id, name: p.name }))} /></>;
}
