import type { Metadata } from "next";
import Link from "next/link";
import { CheckoutForm } from "@/components/store/checkout-form";
import { SHOWCASE } from "@/lib/data";
import { getShop } from "@/lib/store-data";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };
export default async function Page() {
  const { settings: s } = await getShop();
  return <div className="wrap min-h-[70svh] pt-6 pb-20 md:pt-10"><h1 className="display mb-8 text-7xl md:mb-12 md:text-9xl">Checkout</h1>{SHOWCASE ? <><p className="max-w-xl text-xl">Online orders aren&apos;t open just yet. Your cart is saved on this device, so it&apos;ll be here when they are.</p><Link href="/shop" className="btn mt-7 bg-lime">Keep looking</Link></> : <CheckoutForm cod={s.codEnabled} bank={Boolean(s.bankDetails)} deliveryDays={s.deliveryDays} />}</div>;
}
