import Link from "next/link";
import { ChevronDown } from "lucide-react";

/**
 * Long-form dashboard guidance — collapsed by default to prioritize metrics (Digital Architect).
 */
export function InsightToolsPanel() {
  return (
    <details className="group rounded-xl bg-muted/50 p-4 [&_summary::-webkit-details-marker]:hidden">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-left">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Panduan singkat
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Export CSV, estimasi porsi dari stok, dan alur laporan.
          </p>
        </div>
        <ChevronDown
          className="size-5 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180"
          aria-hidden
        />
      </summary>
      <ul className="mt-4 space-y-3 border-t border-[#c4c6cf]/15 pt-4 text-sm leading-snug text-muted-foreground">
        <li>
          <Link
            href="/reports"
            className="font-semibold text-primary underline-offset-4 hover:underline"
          >
            Export laporan (CSV)
          </Link>
          <span> — unduh resep &amp; bahan untuk Excel / Sheets.</span>
        </li>
        <li>
          <span>
            <strong className="font-semibold text-foreground">
              Estimasi produksi
            </strong>{" "}
            (porsi maks dari stok): buka{" "}
            <Link
              href="/recipes"
              className="font-semibold text-primary underline-offset-4 hover:underline"
            >
              daftar resep
            </Link>
            , pilih menu, lalu lihat blok &quot;Estimasi produksi&quot; setelah BOM
            terisi.
          </span>
        </li>
      </ul>
    </details>
  );
}
