import { createHmac, timingSafeEqual } from "node:crypto";

export const SESSION_DAYS = 7;
const sign = (value: string, password: string) => createHmac("sha256", `xaan-session:${password}`).update(value).digest("base64url");
const same = (a: string, b: string) => {
  // Compare fixed-length digests, so timing gives nothing away.
  const h = (s: string) => createHmac("sha256", "xaan-compare").update(s).digest();
  return timingSafeEqual(h(a), h(b));
};

export const passwordMatches = (given: string, password: string) => same(given, password);
export function makeSession(password: string, now = Date.now()) {
  const expires = String(now + SESSION_DAYS * 86_400_000);
  return `${expires}.${sign(expires, password)}`;
}
// Signed with the password itself, so changing the password signs everyone out.
export function sessionIsValid(token: string | undefined, password: string, now = Date.now()) {
  const [expires, mac] = (token ?? "").split(".");
  return Boolean(expires && mac) && same(mac, sign(expires, password)) && Number(expires) > now;
}
