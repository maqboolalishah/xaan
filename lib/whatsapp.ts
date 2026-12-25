import { rs } from "./format";

export interface ChatLine { name: string; colour?: string; price: number; qty: number }
type Delivery = { shippingFee: number; freeShippingOver: number };

export const deliveryFee = (subtotal: number, s: Delivery) => (s.freeShippingOver > 0 && subtotal >= s.freeShippingOver ? 0 : s.shippingFee);

// The message a shopper sends us. They can still edit it before it goes.
export function orderMessage(lines: ChatLine[], s: Delivery) {
  const subtotal = lines.reduce((n, l) => n + l.price * l.qty, 0);
  const fee = deliveryFee(subtotal, s);
  return [
    "Hi XAAN, I'd like to order:",
    "",
    ...lines.map((l) => `${l.qty} x ${l.name}${l.colour ? ` (${l.colour})` : ""}: ${rs(l.price * l.qty)}`),
    "",
    `Delivery: ${fee ? rs(fee) : "free"}`,
    `Total: ${rs(subtotal + fee)}`,
    "",
    "Name:",
    "Address:",
    "City:",
  ].join("\n");
}
export const chatLink = (number: string, text: string) => `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
