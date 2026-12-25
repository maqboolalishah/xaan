import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { sessionIsValid } from "./session";

export const COOKIE = "xaan-admin";
export const adminPassword = () => process.env.ADMIN_PASSWORD || null;

export async function isAdmin() {
  const password = adminPassword();
  return password !== null && sessionIsValid((await cookies()).get(COOKIE)?.value, password);
}
// Call at the top of every admin page and every admin action.
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}
