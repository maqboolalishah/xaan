"use server";

import { SHOWCASE, data } from "@/lib/data";
import { checkoutSchema, emailSchema, firstError } from "@/lib/schemas";
import type { Result } from "@/lib/types";

export async function placeOrder(input: unknown): Promise<Result<{ token: string }>> {
  const parsed = checkoutSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  if (SHOWCASE) return { ok: false, error: "Online orders aren't open yet. Check back soon." };
  return data.createOrder(parsed.data);
}

export async function subscribe(email: string, source: string): Promise<Result> {
  const parsed = emailSchema.safeParse(email);
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  if (SHOWCASE) return { ok: false, error: "Our list isn't open yet. Check back soon." };
  await data.subscribe(parsed.data, String(source).slice(0, 40));
  return { ok: true };
}

export async function trackOrder(number: string, phone: string): Promise<Result<{ token: string }>> {
  const order = await data.findOrder(String(number), String(phone));
  return order ? { ok: true, token: order.token } : { ok: false, error: "No order matches that number and phone. Check both and try again." };
}
