import { Menu } from "lucide-react";

export function TopAppBar({
  title,
  brand = "CostMate",
}: {
  title: string;
  brand?: string;
}) {
  return (
    <header className="sticky top-0 z-40 w-full bg-slate-50/90 shadow-none backdrop-blur-xl dark:bg-slate-900/90">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-4">
        <div className="flex items-center gap-4">
          <button
            type="button"
            className="text-indigo-900 transition-all duration-200 active:scale-95 dark:text-indigo-400"
            aria-label="Menu"
          >
            <Menu className="h-6 w-6" strokeWidth={2} />
          </button>
          <h1 className="font-[family-name:var(--font-heading)] text-lg font-bold tracking-tight text-indigo-900 dark:text-indigo-400">
            {title}
          </h1>
        </div>
        <span className="font-[family-name:var(--font-heading)] text-xl font-bold text-indigo-900 dark:text-indigo-300">
          {brand}
        </span>
      </div>
    </header>
  );
}
