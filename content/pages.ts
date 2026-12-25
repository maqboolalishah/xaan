import { rs } from "@/lib/format";
import type { Settings } from "@/lib/types";

// The words on the information pages. Fees, days and contact details come from Admin > Settings.
// These are drafts: read them, and have the privacy page and terms checked before launch.
export interface Page { title: string; intro: string; sections: [heading: string, body: string][] }

const pay = (s: Settings) => [s.codEnabled && "cash on delivery", s.bankDetails && "bank transfer"].filter(Boolean).join(" or ");
const fee = (s: Settings) => `Delivery is ${rs(s.shippingFee)}${s.freeShippingOver ? `, and free on orders over ${rs(s.freeShippingOver)}` : ""}.`;

export const pages = {
  about: (): Page => ({
    title: "Loud bags for full lives",
    intro: "XAAN makes bags for people who carry too much and refuse to look sorry about it.",
    sections: [
      ["Why we started", "Most bags pick a side: they look good, or they hold your stuff. We wanted both, in colours you can spot from across the street."],
      ["How we design", "Every bag starts with what goes in it. Laptop, bottle, charger, jacket, snacks. Then we make the shape bolder and the colour louder."],
      ["Why drops are small", "We make a little, see what you love, then make more of that. Fewer bags sitting around, and less chance of meeting your twin."],
    ],
  }),
  faq: (s: Settings): Page => ({
    title: "Questions, answered",
    intro: "The things people ask before they buy.",
    sections: [
      ...(s.whatsapp ? [["Can I order on WhatsApp?", "Yes. Tap Order on WhatsApp on a bag or in your cart. Your order is already written, so just add your name and address and send it."] as [string, string]] : []),
      ["How do I pay?", `By ${pay(s)}.`],
      ["How long does delivery take?", `${s.deliveryDays}, anywhere in Pakistan. ${fee(s)}`],
      ["Can I return a bag?", s.returnDays ? `Yes, within ${s.returnDays} days, as long as it's unused and still has its tags.` : "Only if it arrives damaged or isn't what you ordered."],
      ["What's a drop?", "A small batch that opens at a set time. You can see the bag before then, but you can't buy it until the countdown ends."],
      ["Will a sold-out colour come back?", "Often, yes. Join the list and we'll tell you when it does."],
      ["Do charms fit every bag?", "They clip onto any strap, ring, buckle or zip."],
      ["Where's my order?", "Open Track an order and enter your order number and phone number."],
    ],
  }),
  shipping: (s: Settings): Page => ({
    title: "Delivery and returns",
    intro: `We deliver all over Pakistan in ${s.deliveryDays}.`,
    sections: [
      ["Delivery", `${fee(s)} We'll call or message if we need help finding you.`],
      ["Payment", `Pay by ${pay(s)}.${s.bankDetails ? " Bank transfer orders ship once the payment arrives." : ""}`],
      ["Returns", s.returnDays ? `Changed your mind? Send it back within ${s.returnDays} days of delivery, unused and with tags. You pay for return delivery, and we refund the bag once we've checked it.` : "We don't take change-of-mind returns."],
      ["Damaged or wrong item", "Tell us as soon as you spot it, with a photo. We'll replace it or refund you, and we cover the delivery."],
    ],
  }),
  privacy: (s: Settings): Page => ({
    title: "Privacy",
    intro: "What we keep, why we keep it, and how to have it removed.",
    sections: [
      ["When you order", "We keep your name, phone, address and email (if you give it) so we can deliver your order and help if something goes wrong." + (s.whatsapp ? " If you order on WhatsApp, your messages also pass through WhatsApp, under its own privacy policy." : "")],
      ["When you join the list", "We keep your email to tell you about drops and restocks. Ask us to take you off at any time."],
      ["On your device", "Your cart and wishlist are saved in your browser only. This site has no advertising or tracking cookies."],
      ["Who sees it", "Only us, and the courier who needs your name, phone and address to deliver. We don't sell your details."],
      ["Your choices", `You can ask to see, fix or delete what we hold about you${s.email ? ` by writing to ${s.email}` : " through the contact page"}.`],
    ],
  }),
  terms: (s: Settings): Page => ({
    title: "Terms",
    intro: "The short version of how buying from us works.",
    sections: [
      ["Orders", "Placing an order is an offer to buy. It becomes final when we confirm it. If something is out of stock or priced wrongly, we'll tell you and cancel it."],
      ["Prices", "Prices are in Pakistani rupees. Delivery is added at checkout."],
      ["Drops", "Drops are first come, first served. A bag in your cart isn't reserved until you place the order."],
      ["Returns", s.returnDays ? `Unused items with tags can come back within ${s.returnDays} days. See Delivery and returns.` : "See Delivery and returns."],
      ["Photos and colours", "We try to show colours accurately, but screens differ."],
    ],
  }),
};
