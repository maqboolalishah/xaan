import { notFound } from "next/navigation";

// Sends unknown addresses to the store's own "not found" page, with header and footer.
export default function Missing() {
  notFound();
}
