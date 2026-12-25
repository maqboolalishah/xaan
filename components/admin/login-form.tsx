"use client";

import { useActionState } from "react";
import { signIn } from "@/app/actions/admin";

export function LoginForm() {
  const [error, action, busy] = useActionState(signIn, null);
  return (
    <form action={action} className="grid gap-3">
      <input name="password" type="password" required autoComplete="current-password" aria-label="Password" placeholder="Password" className="field h-14" />
      {error ? <p role="alert" className="text-[15px] font-semibold text-lime">{error}</p> : null}
      <button disabled={busy} className="btn bg-lime">{busy ? "Checking" : "Sign in"}</button>
    </form>
  );
}
