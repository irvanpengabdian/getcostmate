import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export function RecipeDetailNav({ backHref }: { backHref: string }) {
  return (
    <nav className="sticky top-0 z-40 w-full border-b border-[#edeeef]/80 bg-slate-50/95 backdrop-blur-md dark:border-border dark:bg-slate-950/95">
      <div className="mx-auto flex h-14 max-w-4xl items-center justify-between px-4 md:px-6">
        <div className="flex items-center gap-3">
          <Link
            href={backHref}
            className="flex h-10 w-10 items-center justify-center rounded-full text-indigo-900 transition-colors hover:bg-slate-200/80 dark:text-indigo-300 dark:hover:bg-slate-800"
            aria-label="Kembali"
          >
            <ArrowLeft className="h-5 w-5" strokeWidth={2} />
          </Link>
          <h1 className="font-[family-name:var(--font-heading)] text-lg font-bold tracking-tight text-indigo-900 dark:text-indigo-300">
            Detail resep
          </h1>
        </div>
      </div>
    </nav>
  );
}
