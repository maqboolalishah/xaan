import type { CheckoutInput, DropInput, ProductInput, SettingsInput } from "../schemas";
import type { Drop, Order, OrderStatus, Product, Result, Settings, Subscriber } from "../types";

// Everything the store and admin read or write goes through this contract.
// To add a database, write one file that implements it and swap it in lib/data/index.ts.
export interface DataSource {
  getSettings(): Promise<Settings>;
  listProducts(): Promise<Product[]>; // live only, newest first
  getProductBySlug(slug: string): Promise<Product | null>; // live only
  listDrops(): Promise<Drop[]>; // soonest first
  createOrder(input: CheckoutInput): Promise<Result<{ token: string }>>;
  getOrderByToken(token: string): Promise<Order | null>;
  findOrder(number: string, phone: string): Promise<Order | null>;
  subscribe(email: string, source: string): Promise<void>;

  // Admin only: callers must check the session first.
  adminListProducts(): Promise<Product[]>;
  adminGetProduct(id: string): Promise<Product | null>;
  adminSaveProduct(input: ProductInput, id: string | null): Promise<Result<{ id: string }>>;
  adminDeleteProduct(id: string): Promise<void>;
  adminSaveDrop(input: DropInput, id: string | null): Promise<Result<{ id: string }>>;
  adminDeleteDrop(id: string): Promise<void>;
  adminListOrders(): Promise<Order[]>; // newest first
  adminGetOrder(id: string): Promise<Order | null>;
  adminUpdateOrder(id: string, change: { status?: OrderStatus; paid?: boolean }): Promise<Result>;
  adminListSubscribers(): Promise<Subscriber[]>;
  adminSaveSettings(input: SettingsInput): Promise<void>;
  saveUpload(name: string, bytes: Buffer): Promise<string>; // returns the public path
}
