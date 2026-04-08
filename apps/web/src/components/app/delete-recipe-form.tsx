"use client";

import { Button } from "@/components/ui/button";

export function DeleteRecipeForm({
  deleteAction,
}: {
  deleteAction: (formData: FormData) => Promise<void>;
}) {
  return (
    <form
      action={deleteAction}
      onSubmit={(e) => {
        if (!confirm("Hapus resep ini beserta BOM-nya?")) e.preventDefault();
      }}
    >
      <Button type="submit" variant="destructive" size="sm">
        Hapus resep
      </Button>
    </form>
  );
}
