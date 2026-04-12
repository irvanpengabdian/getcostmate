import { eq } from "drizzle-orm";

import { db } from "@/db";
import { inventoryLogs } from "@/db/schema";
import { requireAppUser } from "@/lib/auth/app-user";

export async function listRecentInventoryLogsForUser(limit = 100) {
  const appUser = await requireAppUser();
  return db.query.inventoryLogs.findMany({
    where: eq(inventoryLogs.userId, appUser.id),
    orderBy: (t, { desc: d }) => [d(t.purchasedAt), d(t.id)],
    limit,
    with: {
      ingredient: {
        columns: {
          id: true,
          name: true,
          baseUnit: true,
          purchaseUnit: true,
        },
      },
    },
  });
}
