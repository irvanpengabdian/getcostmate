"use client";

import { MoreVertical, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type IngredientCardActionsProps = {
  ingredientName: string;
  deleteAction: () => Promise<void>;
};

/**
 * Isolates destructive delete away from the primary purchase CTA (Digital Architect / ops safety).
 */
export function IngredientCardActions({
  ingredientName,
  deleteAction,
}: IngredientCardActionsProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  return (
    <div ref={rootRef} className="relative shrink-0">
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        className={cn(
          "rounded-xl text-muted-foreground hover:bg-[#eceef0] hover:text-foreground",
          open && "bg-[#eceef0] text-foreground",
        )}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={`Aksi lain untuk ${ingredientName}`}
        onClick={() => setOpen((v) => !v)}
      >
        <MoreVertical className="size-4" strokeWidth={2} />
      </Button>
      {open ? (
        <div
          role="menu"
          className="absolute right-0 z-20 mt-1 min-w-[11rem] rounded-xl bg-white py-1 shadow-[0_8px_24px_rgba(25,28,29,0.12)] dark:bg-card"
        >
          <form
            action={deleteAction}
            onSubmit={(e) => {
              if (
                !confirm(
                  `Hapus "${ingredientName}" dari daftar bahan? Tindakan ini tidak bisa dibatalkan.`,
                )
              ) {
                e.preventDefault();
                return;
              }
              setOpen(false);
            }}
          >
            <Button
              type="submit"
              variant="ghost"
              size="sm"
              className="h-9 w-full justify-start gap-2 rounded-lg px-3 text-destructive hover:bg-[#ffdad6]/50 hover:text-destructive dark:hover:bg-destructive/10"
            >
              <Trash2 className="size-4 shrink-0" aria-hidden />
              Hapus bahan
            </Button>
          </form>
        </div>
      ) : null}
    </div>
  );
}
