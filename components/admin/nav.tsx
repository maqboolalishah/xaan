"use client";

import { ClipboardList, ExternalLink, House, LogOut, Mail, Settings, ShoppingBag, Timer } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "@/app/actions/admin";
import { Wordmark } from "../wordmark";

const links = [
  { href: "/admin", label: "Home", Icon: House },
  { href: "/admin/orders", label: "Orders", Icon: ClipboardList },
  { href: "/admin/products", label: "Products", Icon: ShoppingBag },
  { href: "/admin/drops", label: "Drops", Icon: Timer },
  { href: "/admin/subscribers", label: "Email list", Icon: Mail },
  { href: "/admin/settings", label: "Settings", Icon: Settings },
];

export function AdminNav({ fresh }: { fresh: number }) {
  const path = usePathname();
  const item = "flex h-11 items-center gap-3 rounded-xl px-3 text-[15px] font-medium whitespace-nowrap transition-colors";
  return (
    <aside className="bg-choc text-white lg:sticky lg:top-0 lg:flex lg:h-svh lg:flex-col lg:p-4">
      <Link href="/admin" aria-label="Admin home" className="inline-block px-4 pt-4 lg:px-3 lg:pt-3 lg:pb-8"><Wordmark className="h-6 w-auto text-lime" /></Link>
      <nav aria-label="Admin" className="flex gap-1 overflow-x-auto p-3 [scrollbar-width:none] lg:flex-1 lg:flex-col lg:p-0">
        {links.map(({ href, label, Icon }) => {
          const on = href === "/admin" ? path === href : path.startsWith(href);
          return <Link key={href} href={href} aria-current={on ? "page" : undefined} className={`${item} ${on ? "bg-lime text-choc" : "hover:bg-white/10"}`}><Icon size={18} />{label}{href === "/admin/orders" && fresh ? <span className={`ml-auto grid h-6 min-w-6 place-items-center rounded-full px-1.5 text-xs font-bold ${on ? "bg-choc text-white" : "bg-lime text-choc"}`}>{fresh}<span className="sr-only"> new</span></span> : null}</Link>;
        })}
        <a href="/" target="_blank" className={`${item} hover:bg-white/10 lg:mt-auto`}><ExternalLink size={18} />View shop</a>
        <form action={signOut}><button className={`${item} w-full hover:bg-white/10`}><LogOut size={18} />Sign out</button></form>
      </nav>
    </aside>
  );
}
