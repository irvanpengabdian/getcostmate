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

type NavItem = {
  href: string;
  label: string;
  Icon: LucideIcon;
};

const items: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", Icon: LayoutDashboard },
  { href: "/ingredients", label: "Bahan", Icon: PackageSearch },
  { href: "/recipes", label: "Resep", Icon: UtensilsCrossed },
  { href: "/inventory", label: "Stok", Icon: Warehouse },
  { href: "/reports", label: "Laporan", Icon: FileSpreadsheet },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 rounded-t-2xl border-t border-slate-100/80 bg-white/80 shadow-[0_-8px_24px_rgba(25,28,29,0.06)] backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/80">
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
              className={
                active
                  ? "flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl bg-emerald-100 px-1 py-1.5 text-emerald-900 transition-transform duration-200 ease-out active:scale-90 dark:bg-emerald-900/30 dark:text-emerald-400 sm:px-3"
                  : "flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-slate-500 transition-transform duration-200 ease-out hover:text-indigo-700 active:scale-90 dark:text-slate-400 dark:hover:text-indigo-300 sm:px-3"
              }
            >
              <Icon className="h-5 w-5 shrink-0" strokeWidth={1.75} aria-hidden />
              <span className="max-w-full truncate font-[family-name:var(--font-sans)] text-[9px] font-medium uppercase tracking-wider sm:text-[10px]">
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
