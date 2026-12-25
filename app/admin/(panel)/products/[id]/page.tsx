import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductForm } from "@/components/admin/product-form";
import { requireAdmin } from "@/lib/auth";
import { data } from "@/lib/data";

export const metadata: Metadata = { title: "Edit product" };
export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const [product, drops] = await Promise.all([data.adminGetProduct((await params).id), data.listDrops()]);
  if (!product) notFound();
  // A new version of the product resets the form, so its stock numbers are never out of date after saving.
  return <ProductForm key={JSON.stringify(product)} product={product} drops={drops} />;
}
