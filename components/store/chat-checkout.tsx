"use client";

import Link from "next/link";
import { rs } from "@/lib/format";
import { deliveryFee } from "@/lib/whatsapp";
import { CartLines } from "./panels";
import { useShop } from "./shop-provider";
import { WhatsAppOrder } from "./whatsapp-order";

// Stands in for the checkout form while the shop can't store orders.
export function ChatCheckout() {
  const { lines, subtotal, settings, chatLines } = useShop();
  if (!lines.length) return <><p className="text-lg">Your cart is empty, so there&apos;s nothing to check out yet.</p><Link href="/shop" className="btn mt-6 bg-lime">Shop bags</Link></>;
  if (!settings.whatsapp) return <><p className="max-w-xl text-xl">Online orders aren&apos;t open just yet. Your cart is saved on this device, so it&apos;ll be here when they are.</p><Link href="/shop" className="btn mt-7 bg-lime">Keep looking</Link></>;
  const fee = deliveryFee(subtotal, settings);
  return (
    <div className="grid items-start gap-10 lg:grid-cols-[1.2fr_1fr] lg:gap-20">
      <CartLines />
      <section aria-label="Order total" className="rounded-3xl bg-milk p-6 md:p-8">
        <dl className="grid grid-cols-2 gap-y-2 [&>dd]:text-right"><dt>Subtotal</dt><dd>{rs(subtotal)}</dd><dt>Delivery</dt><dd>{fee ? rs(fee) : "Free"}</dd></dl>
        <p className="mt-4 mb-5 flex items-baseline justify-between font-semibold">Total <span className="display text-4xl">{rs(subtotal + fee)}</span></p>
        {chatLines.length ? <WhatsAppOrder lines={chatLines} className="bg-choc text-white hover:bg-cocoa" /> : <p className="font-semibold">Fix the items marked in red to continue.</p>}
        <p className="mt-4 text-[15px]">We take orders on WhatsApp for now. Your order is already written, so just add your name and address and send it.</p>
      </section>
    </div>
  );
}
