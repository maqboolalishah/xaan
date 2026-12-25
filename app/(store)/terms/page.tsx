import type { Metadata } from "next";
import { ContentPage } from "@/components/store/content-page";
import { pages } from "@/content/pages";
import { getShop } from "@/lib/store-data";

export const metadata: Metadata = { title: "Terms", alternates: { canonical: "/terms" } };
export default async function Page() {
  return <ContentPage page={pages.terms((await getShop()).settings)} />;
}
