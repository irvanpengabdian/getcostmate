"use client";

import {
  type LucideIcon,
  FileSpreadsheet,
  LayoutDashboard,
  PackageSearch,
  UtensilsCrossed,
  Warehouse,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

type NavItem = {
  href: string;
  label: string;
  Icon: LucideIcon;
};

const items: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", Icon: LayoutDashboard },
  { href: "/ingredients", label: "Inventori", Icon: PackageSearch },
  { href: "/recipes", label: "Resep", Icon: UtensilsCrossed },
  { href: "/inventory", label: "Stok", Icon: Warehouse },
  { href: "/reports", label: "Laporan", Icon: FileSpreadsheet },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 rounded-t-2xl bg-white/90 shadow-[0_-12px_32px_rgba(25,28,30,0.08)] backdrop-blur-xl dark:bg-slate-950/90">
      <div className="mx-auto flex max-w-7xl items-center justify-around px-1 py-2 sm:px-4 sm:py-3">
        {items.map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
          const { Icon } = item;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1.5 transition-transform duration-200 ease-out active:scale-90 sm:px-3",
                active
                  ? "bg-[#9ff5c1]/25 text-[#0a6c44] dark:bg-[#0a6c44]/15"
                  : "text-muted-foreground hover:text-foreground/80",
              )}
            >
              <Icon
                className={cn(
                  "h-5 w-5 shrink-0",
                  active ? "text-[#0a6c44]" : "text-muted-foreground",
                )}
                strokeWidth={active ? 2.25 : 1.75}
                aria-hidden
              />
              <span
                className={cn(
                  "max-w-full truncate text-[9px] font-semibold uppercase tracking-wider sm:text-[10px]",
                )}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
