import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/login-form";
import { Wordmark } from "@/components/wordmark";
import { isAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Sign in" };
export default async function Login() {
  if (await isAdmin()) redirect("/admin");
  return (
    <main className="grid min-h-svh place-items-center bg-choc px-4">
      <div className="w-full max-w-sm"><Wordmark className="mb-10 w-full text-lime" /><h1 className="mb-4 text-xl font-semibold text-white">Shop admin</h1><LoginForm /></div>
    </main>
  );
}
