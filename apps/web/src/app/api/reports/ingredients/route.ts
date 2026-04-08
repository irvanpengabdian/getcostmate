import { auth } from "@clerk/nextjs/server";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

import { db } from "@/db";
import { ingredients } from "@/db/schema";
import { requireAppUser } from "@/lib/auth/app-user";
import { CSV_UTF8_BOM, toCsv } from "@/lib/reports/csv";

export async function GET() {
  const { userId } = await auth();
  if (!userId) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const appUser = await requireAppUser();

  const rows = await db.query.ingredients.findMany({
    where: eq(ingredients.userId, appUser.id),
    orderBy: (t, { asc }) => [asc(t.name)],
  });

  const header = [
    "nama",
    "satuan_dasar",
    "satuan_beli",
    "konversi_ke_dasar",
    "harga_per_satuan_dasar",
    "stok_satuan_dasar",
    "deskripsi",
  ];

  const dataRows = rows.map((r) => [
    r.name,
    r.baseUnit,
    r.purchaseUnit,
    r.conversionRate,
    r.currentPricePerBaseUnit,
    r.currentStockInBaseUnit,
    r.description ?? "",
  ]);

  const csv = CSV_UTF8_BOM + toCsv([header, ...dataRows]);
  const filename = `saji-bahan-${new Date().toISOString().slice(0, 10)}.csv`;

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
