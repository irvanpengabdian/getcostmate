import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/** Pesan error standar untuk form / server action. */
export function FieldError({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  if (children == null || children === "") return null;
  return (
    <p
      role="alert"
      className={cn("text-sm font-medium text-destructive", className)}
    >
      {children}
    </p>
  );
}
