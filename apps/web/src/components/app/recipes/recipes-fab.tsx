import { Plus } from "lucide-react";
import Link from "next/link";

export function RecipesFab() {
  return (
    <Link
      href="/recipes/new"
      className="fixed bottom-24 right-6 z-40 flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-[#002045] to-[#1a365d] text-white shadow-xl transition-transform hover:scale-105 active:scale-95"
      title="Tambah resep baru"
      aria-label="Tambah resep baru"
    >
      <Plus className="h-7 w-7" strokeWidth={2.5} />
    </Link>
  );
}
