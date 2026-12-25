import type { Metadata } from "next";
import { ContentPage } from "@/components/store/content-page";
import { pages } from "@/content/pages";
import { getShop } from "@/lib/store-data";

export const metadata: Metadata = { title: "Delivery and returns", alternates: { canonical: "/shipping-returns" } };
export default async function Page() {
  return <ContentPage page={pages.shipping((await getShop()).settings)} />;
}
