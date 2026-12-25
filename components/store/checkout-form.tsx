"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { placeOrder } from "@/app/actions/store";
import { rs } from "@/lib/format";
import { CartLines } from "./panels";
import { useShop } from "./shop-provider";

const Field = ({ label, name, optional, ...rest }: { label: string; name: string; optional?: boolean } & React.InputHTMLAttributes<HTMLInputElement>) => (
  <label className="block"><span className="mb-1.5 block text-[15px] font-semibold">{label}{optional ? <span className="font-normal"> (optional)</span> : null}</span><input name={name} required={!optional} className="field" {...rest} /></label>
);

export function CheckoutForm({ cod, bank, deliveryDays }: { cod: boolean; bank: boolean; deliveryDays: string }) {
  const { lines, subtotal, settings, clear } = useShop();
  const router = useRouter();
  const [busy, start] = useTransition();
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const shipping = settings.freeShippingOver > 0 && subtotal >= settings.freeShippingOver ? 0 : settings.shippingFee;

  if (done) return <p role="status" className="display text-4xl">Order placed. Opening it now.</p>;
  if (!lines.length) return <><p className="text-lg">Your cart is empty, so there&apos;s nothing to check out yet.</p><Link href="/shop" className="btn mt-6 bg-lime">Shop bags</Link></>;

  return (
    <form
      className="grid items-start gap-10 lg:grid-cols-[1.2fr_1fr] lg:gap-20"
      onSubmit={(e) => {
        e.preventDefault();
        const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
        setError("");
        start(async () => {
          const r = await placeOrder({ ...f, items: lines.map(({ line }) => ({ productId: line.p, colourId: line.c, qty: line.q })) }).catch(() => ({ ok: false as const, error: "We couldn't reach the shop. Check your connection and try again." }));
          if (!r.ok) {
            setError(r.error);
            router.refresh(); // show the latest stock
            return;
          }
          setDone(true);
          clear();
          router.push(`/order/${r.token}`);
        });
      }}
    >
      <div className="flex flex-col gap-10">
        <fieldset className="grid gap-4 sm:grid-cols-2">
          <legend className="display mb-4 text-4xl">Where is it going?</legend>
          <Field label="Full name" name="name" autoComplete="name" maxLength={100} />
          <Field label="Phone" name="phone" type="tel" autoComplete="tel" inputMode="tel" placeholder="0300 1234567" />
          <div className="sm:col-span-2"><Field label="Address" name="address" autoComplete="street-address" placeholder="House, street, area" maxLength={400} /></div>
          <Field label="City" name="city" autoComplete="address-level2" maxLength={80} />
          <Field label="Email" name="email" type="email" autoComplete="email" optional />
          <div className="sm:col-span-2"><Field label="Note for the rider" name="notes" placeholder="Ring twice, the dog is friendly" maxLength={500} optional /></div>
        </fieldset>
        <fieldset>
          <legend className="display mb-4 text-4xl">How are you paying?</legend>
          <div className="grid gap-3">
            {[cod && ["cod", "Cash on delivery", "Pay the rider when it reaches you."], bank && ["bank", "Bank transfer", "You'll get the account details after ordering."]].filter((x): x is string[] => Boolean(x)).map(([v, t, d], i) => (
              <label key={v} className="flex cursor-pointer items-center gap-4 rounded-2xl bg-milk p-5 transition-colors has-checked:bg-lime"><input type="radio" name="payment" value={v} defaultChecked={i === 0} className="size-5 accent-choc" /><span><b className="block">{t}</b><span className="text-[15px]">{d}</span></span></label>
            ))}
          </div>
        </fieldset>
      </div>
      <section aria-label="Your order" className="rounded-3xl bg-milk p-5 md:p-8 lg:sticky lg:top-28 [&_.bg-milk]:bg-white">
        <CartLines />
        <dl className="mt-6 grid gap-2 border-t border-choc/20 pt-5">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{rs(subtotal)}</dd></div>
          <div className="flex justify-between"><dt>Delivery, {deliveryDays}</dt><dd>{shipping ? rs(shipping) : "Free"}</dd></div>
          <div className="mt-2 flex items-baseline justify-between font-semibold"><dt>Total</dt><dd className="display text-4xl">{rs(subtotal + shipping)}</dd></div>
        </dl>
        {error ? <p role="alert" className="mt-4 rounded-xl bg-[#a3261c] p-4 text-[15px] font-semibold text-white">{error}</p> : null}
        <button disabled={busy} className="btn mt-5 h-16 w-full bg-choc text-lg text-white hover:bg-cocoa">{busy ? "Placing your order" : "Place order"}</button>
        <p className="mt-3 text-sm">By ordering you agree to our <Link href="/terms" className="underline underline-offset-2">terms</Link>.</p>
      </section>
    </form>
  );
}
