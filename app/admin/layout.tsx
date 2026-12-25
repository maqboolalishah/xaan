import type { Metadata } from "next";

export const metadata: Metadata = { title: { default: "Admin | XAAN", template: "%s | XAAN admin" }, robots: { index: false, follow: false } };
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}
