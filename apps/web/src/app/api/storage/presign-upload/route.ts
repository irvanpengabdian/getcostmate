import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { auth } from "@clerk/nextjs/server";
import { randomUUID } from "crypto";
import { NextResponse } from "next/server";

import { requireAppUser } from "@/lib/auth/app-user";
import { getR2PublicBaseUrl } from "@/lib/storage/recipe-cover-url";
import { r2, r2Bucket } from "@/lib/storage/r2";

const CONTENT_TO_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

/**
 * Minta URL upload langsung ke R2. Body: `{ "contentType": "image/jpeg" }`.
 * Respons: `{ uploadUrl, publicUrl }` — PUT file ke uploadUrl, lalu simpan publicUrl di form.
 */
export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let appUser;
  try {
    appUser = await requireAppUser();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const publicBase = getR2PublicBaseUrl();
  if (!publicBase) {
    return NextResponse.json(
      { error: "storage_unconfigured", message: "R2_PUBLIC_BASE_URL belum diatur." },
      { status: 503 },
    );
  }

  const body = (await req.json().catch(() => null)) as
    | { contentType?: string }
    | null;

  const contentType = body?.contentType?.trim() ?? "";
  const ext = CONTENT_TO_EXT[contentType];
  if (!ext) {
    return NextResponse.json(
      { error: "Unsupported content type (gunakan JPEG, PNG, atau WebP)" },
      { status: 400 },
    );
  }

  const key = `recipes/${appUser.id}/${randomUUID()}.${ext}`;

  const cmd = new PutObjectCommand({
    Bucket: r2Bucket,
    Key: key,
    ContentType: contentType,
  });

  const uploadUrl = await getSignedUrl(r2, cmd, { expiresIn: 120 });
  const publicUrl = `${publicBase}/${key}`;

  return NextResponse.json({ uploadUrl, publicUrl, key });
}
