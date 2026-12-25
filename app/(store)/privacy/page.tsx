import type { Metadata } from "next";
import { ContentPage } from "@/components/store/content-page";
import { pages } from "@/content/pages";
import { getShop } from "@/lib/store-data";

export const metadata: Metadata = { title: "Privacy", alternates: { canonical: "/privacy" } };
export default async function Page() {
  return <ContentPage page={pages.privacy((await getShop()).settings)} />;
}
