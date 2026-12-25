export const CATEGORIES = [
  { id: "tote", name: "Totes" },
  { id: "backpack", name: "Backpacks" },
  { id: "shoulder", name: "Shoulder bags" },
  { id: "satchel", name: "Satchels" },
  { id: "charm", name: "Charms" },
] as const;
export type Category = (typeof CATEGORIES)[number]["id"];

export const MOODS = [
  { id: "campus", name: "Campus", line: "Laptop, lunch, lies about the reading." },
  { id: "night-out", name: "Night out", line: "Phone, lipstick, zero responsibilities." },
  { id: "errands", name: "Errands", line: "Went for milk. Came back with a lamp." },
  { id: "weekend", name: "Weekend away", line: "Two days. Seven outfits." },
] as const;
export type Mood = (typeof MOODS)[number]["id"];

export interface Colour {
  id: string;
  name: string;
  hex: string;
  stock: number;
  photos: string[]; // the first one is the cover
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  category: Category;
  moods: Mood[];
  price: number;
  compareAt: number | null;
  colours: Colour[];
  details: string[];
  size: string;
  litres: number; // 0 when it does not apply (charms)
  fitsLaptop: boolean;
  dropId: string | null;
  status: "live" | "draft";
  createdAt: string;
}

export interface Drop {
  id: string;
  name: string;
  blurb: string;
  startsAt: string;
}

export const ORDER_STATUSES = ["new", "confirmed", "shipped", "delivered", "cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];
export type PaymentMethod = "cod" | "bank";

export interface OrderItem {
  productId: string;
  colourId: string;
  name: string;
  colour: string;
  photo: string;
  price: number;
  qty: number;
}

export interface Order {
  id: string;
  number: string;
  token: string; // secret part of the customer's order link
  createdAt: string;
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  total: number;
  payment: PaymentMethod;
  status: OrderStatus;
  paid: boolean;
  customer: { name: string; phone: string; email: string; address: string; city: string; notes: string };
}

export interface Subscriber {
  email: string;
  createdAt: string;
  source: string;
}

export interface Settings {
  announcement: string;
  saleName?: string; // shown beside the discount on anything with an old price
  heroLine: string;
  heroProductId: string;
  shippingFee: number;
  freeShippingOver: number; // 0 turns free shipping off
  deliveryDays: string;
  returnDays: number;
  codEnabled: boolean;
  bankDetails: string; // bank transfer is offered only when this is filled in
  whatsapp: string;
  email: string;
  instagram: string;
  tiktok: string;
}

export type Result<T = object> = ({ ok: true } & T) | { ok: false; error: string };
