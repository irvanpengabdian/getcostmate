import { Menu } from "lucide-react";
import { currentUser } from "@clerk/nextjs/server";

export async function RecipesCatalogHeader() {
  const user = await currentUser();
  const name = user?.firstName || user?.username || "Pengguna";
  const img = user?.imageUrl;

  return (
    <header className="sticky top-0 z-40 w-full bg-slate-50/95 px-6 py-4 backdrop-blur-md dark:bg-slate-950/95">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            type="button"
            className="text-indigo-900 transition-all duration-200 active:scale-95 dark:text-indigo-400"
            aria-label="Menu"
          >
            <Menu className="h-6 w-6" strokeWidth={2} />
          </button>
          <h1 className="font-[family-name:var(--font-heading)] text-lg font-bold tracking-tight text-indigo-900 dark:text-indigo-300">
            CostMate
          </h1>
        </div>
        <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#e7e8e9] dark:bg-slate-800">
          {img ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={img}
              alt=""
              className="h-full w-full object-cover"
              width={40}
              height={40}
            />
          ) : (
            <span className="text-sm font-bold text-indigo-900 dark:text-indigo-200">
              {name.slice(0, 1).toUpperCase()}
            </span>
          )}
        </div>
      </div>
    </header>
  );
}
