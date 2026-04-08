import { Bell } from "lucide-react";
import { currentUser } from "@clerk/nextjs/server";

export async function DashboardHeader() {
  const user = await currentUser();
  const name = user?.firstName || user?.username || "Pengguna";
  const img = user?.imageUrl;

  return (
    <header className="fixed top-0 z-50 flex w-full items-center justify-between bg-slate-50/95 px-6 py-4 backdrop-blur-md dark:bg-slate-950/95">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#1a365d] text-sm font-bold text-[#86a0cd]">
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
            <span>{name.slice(0, 1).toUpperCase()}</span>
          )}
        </div>
        <span className="font-[family-name:var(--font-heading)] text-xl font-extrabold text-indigo-950 dark:text-indigo-100">
          CostMate
        </span>
      </div>
      <button
        type="button"
        className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 transition-all duration-200 hover:bg-slate-200/50 active:scale-95 dark:text-slate-400 dark:hover:bg-slate-800/50"
        aria-label="Notifikasi"
      >
        <Bell className="h-6 w-6" strokeWidth={1.5} />
      </button>
    </header>
  );
}
