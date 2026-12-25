import type { Metadata } from "next";
import { Card } from "@/components/admin/ui";
import { CopyButton } from "@/components/admin/copy-button";
import { requireAdmin } from "@/lib/auth";
import { data } from "@/lib/data";
import { date } from "@/lib/format";

export const metadata: Metadata = { title: "Email list" };
export default async function Subscribers() {
  await requireAdmin();
  const subs = await data.adminListSubscribers();
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4"><h1 className="display text-5xl md:text-6xl">Email list</h1>{subs.length ? <CopyButton text={subs.map((s) => s.email).join(", ")} /> : null}</div>
      <Card>{subs.length ? <ul className="divide-y divide-choc/15">{subs.map((s) => <li key={s.email} className="grid gap-x-4 py-3 md:grid-cols-[1.5fr_1fr_8rem]"><b className="break-all">{s.email}</b><span>{s.source}</span><span>{date(s.createdAt)}</span></li>)}</ul> : <p>Nobody yet. Sign-ups from the homepage and drop pages land here.</p>}</Card>
    </>
  );
}
