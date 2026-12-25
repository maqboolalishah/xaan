import type { Metadata } from "next";
import { ChatCheckout } from "@/components/store/chat-checkout";
import { CheckoutForm } from "@/components/store/checkout-form";
import { SHOWCASE } from "@/lib/data";
import { getShop } from "@/lib/store-data";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };
export default async function Page() {
  const { settings: s } = await getShop();
  return <div className="wrap min-h-[70svh] pt-6 pb-20 md:pt-10"><h1 className="display mb-8 text-7xl md:mb-12 md:text-9xl">Checkout</h1>{SHOWCASE ? <ChatCheckout /> : <CheckoutForm cod={s.codEnabled} bank={Boolean(s.bankDetails)} deliveryDays={s.deliveryDays} />}</div>;
}
