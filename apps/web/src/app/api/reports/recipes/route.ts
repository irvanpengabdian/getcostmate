import { auth } from "@clerk/nextjs/server";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

import { db } from "@/db";
import { recipes } from "@/db/schema";
import { requireAppUser } from "@/lib/auth/app-user";
import { CSV_UTF8_BOM, toCsv } from "@/lib/reports/csv";
import {
  recipeGrossMarginPercent,
  recipeHppPerPortion,
} from "@/lib/recipes/recipe-ui";

export async function GET() {
  const { userId } = await auth();
  if (!userId) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const appUser = await requireAppUser();

  const rows = await db.query.recipes.findMany({
    where: eq(recipes.userId, appUser.id),
    orderBy: (t, { asc }) => [asc(t.productName)],
  });

  const header = [
    "nama_produk",
    "kategori",
    "harga_jual",
    "total_hpp",
    "porsi_yield",
    "hpp_per_porsi",
    "margin_bruto_pct",
    "foto_url",
  ];

  const dataRows = rows.map((r) => {
    const margin = recipeGrossMarginPercent(
      r.sellingPrice,
      r.totalHpp,
      r.yieldPortions,
    );
    const hppPortion = recipeHppPerPortion(r.totalHpp, r.yieldPortions);
    return [
      r.productName,
      r.category ?? "",
      r.sellingPrice,
      r.totalHpp,
      String(r.yieldPortions),
      hppPortion.toFixed(2),
      margin != null ? margin.toFixed(2) : "",
      r.coverImageUrl ?? "",
    ];
  });

  const csv = CSV_UTF8_BOM + toCsv([header, ...dataRows]);
  const filename = `saji-resep-${new Date().toISOString().slice(0, 10)}.csv`;

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
