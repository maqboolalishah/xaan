"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { COOKIE, adminPassword, requireAdmin } from "@/lib/auth";
import { SHOWCASE, data } from "@/lib/data";
import { NOT_SAVING } from "@/lib/data/showcase";
import { dropSchema, firstError, productSchema, settingsSchema } from "@/lib/schemas";
import { SESSION_DAYS, makeSession, passwordMatches } from "@/lib/session";
import { ORDER_STATUSES, type OrderStatus, type Result } from "@/lib/types";

const tries = new Map<string, { count: number; until: number }>();

export async function signIn(_: string | null, form: FormData): Promise<string | null> {
  const password = adminPassword();
  if (!password) return "No admin password is set yet. Add ADMIN_PASSWORD to .env.local, or to your host's environment variables, and restart.";
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0] ?? "local";
  const t = tries.get(ip);
  if (t && t.until > Date.now() && t.count >= 8) return "Too many tries. Wait 10 minutes.";
  if (!passwordMatches(String(form.get("password") ?? ""), password)) {
    if (tries.size > 5000) tries.clear();
    tries.set(ip, { count: t && t.until > Date.now() ? t.count + 1 : 1, until: Date.now() + 600_000 });
    return "That password isn't right.";
  }
  tries.delete(ip);
  (await cookies()).set(COOKIE, makeSession(password), { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: SESSION_DAYS * 86_400 });
  redirect("/admin");
}

export async function signOut() {
  (await cookies()).delete(COOKIE);
  redirect("/admin/login");
}

export async function saveProduct(input: unknown, id: string | null): Promise<Result<{ id: string }>> {
  await requireAdmin();
  const parsed = productSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  if (SHOWCASE) return { ok: false, error: NOT_SAVING };
  const result = await data.adminSaveProduct(parsed.data, id);
  refresh();
  return result;
}
export async function deleteProduct(id: string) {
  await requireAdmin();
  if (SHOWCASE) redirect(`/admin/products/${id}`);
  await data.adminDeleteProduct(id);
  redirect("/admin/products");
}

export async function saveDrop(input: unknown, id: string | null): Promise<Result<{ id: string }>> {
  await requireAdmin();
  const parsed = dropSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  if (SHOWCASE) return { ok: false, error: NOT_SAVING };
  const result = await data.adminSaveDrop(parsed.data, id);
  refresh();
  return result;
}
export async function deleteDrop(id: string) {
  await requireAdmin();
  if (SHOWCASE) return;
  await data.adminDeleteDrop(id);
  refresh();
}

export async function updateOrder(id: string, change: { status?: OrderStatus; paid?: boolean }): Promise<Result> {
  await requireAdmin();
  if (change.status && !ORDER_STATUSES.includes(change.status)) return { ok: false, error: "Unknown status." };
  if (SHOWCASE) return { ok: false, error: NOT_SAVING };
  const result = await data.adminUpdateOrder(id, { status: change.status, paid: change.paid });
  refresh();
  return result;
}

export async function saveSettings(input: unknown): Promise<Result> {
  await requireAdmin();
  const parsed = settingsSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  if (SHOWCASE) return { ok: false, error: NOT_SAVING };
  await data.adminSaveSettings(parsed.data);
  refresh();
  return { ok: true };
}
