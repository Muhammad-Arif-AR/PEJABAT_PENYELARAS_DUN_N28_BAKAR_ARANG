"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Clapperboard, Palette, CreditCard, Settings, Plus, BadgeCheck } from "lucide-react";
import { cn } from "@/lib/cn";

const ITEMS = [
  { href: "/projek", label: "Projek", icon: Clapperboard },
  { href: "/jenama", label: "Jenama & kamus", icon: Palette },
  { href: "/bil", label: "Pelan & kredit", icon: CreditCard },
  { href: "/tetapan", label: "Tetapan", icon: Settings },
];

export function Sidebar({ admin = false }: { admin?: boolean }) {
  const path = usePathname();
  const items = admin ? [...ITEMS, { href: "/admin/bayaran", label: "Sahkan bayaran", icon: BadgeCheck }] : ITEMS;
  return (
    <nav aria-label="Navigasi utama" className="flex gap-1 overflow-x-auto border-b border-border p-2 lg:w-60 lg:flex-col lg:border-b-0 lg:border-r lg:p-3">
      <Link href="/projek" className="hidden px-3 pb-4 pt-1 text-lg lg:block">Klip Melayu</Link>
      <Link href="/projek/baharu" className="mb-2 hidden h-10 items-center gap-2 rounded-md bg-accent px-3 font-semibold text-on-accent hover:bg-accent-hover lg:inline-flex">
        <Plus size={16} aria-hidden /> Projek baharu
      </Link>
      {items.map(({ href, label, icon: Icon }) => {
        const active = path === href || (href === "/projek" && path.startsWith("/projek"));
        return (
          <Link key={href} href={href} aria-current={active ? "page" : undefined}
            className={cn("inline-flex h-10 shrink-0 items-center gap-3 rounded-md px-3 text-text-muted hover:text-text",
              active && "bg-surface-raised text-text")}>
            <Icon size={16} aria-hidden /> {label}
          </Link>
        );
      })}
    </nav>
  );
}
