import type { Metadata } from "next";
import { ProductForm } from "@/components/admin/product-form";
import { requireAdmin } from "@/lib/auth";
import { data } from "@/lib/data";

export const metadata: Metadata = { title: "Add a product" };
export default async function NewProduct() {
  await requireAdmin();
  return <ProductForm product={null} drops={await data.listDrops()} />;
}
