import type { Metadata } from "next";
import { ContentPage } from "@/components/store/content-page";
import { pages } from "@/content/pages";
import { getShop } from "@/lib/store-data";

export const metadata: Metadata = { title: "Questions", alternates: { canonical: "/faq" } };
export default async function Page() {
  return <ContentPage page={pages.faq((await getShop()).settings)} />;
}
