import { auth, currentUser } from "@clerk/nextjs/server";
import { eq } from "drizzle-orm";

import { db } from "@/db";
import { users } from "@/db/schema";

/** Wajib dipakai di server actions / RSC: semua query data bisnis harus difilter `userId` dari nilai ini. */
export async function requireAppUser() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const existing = await db.query.users.findFirst({
    where: eq(users.clerkUserId, userId),
  });
  if (existing) return existing;

  const clerkUser = await currentUser();
  if (!clerkUser) throw new Error("Unauthorized");

  const email =
    clerkUser.emailAddresses.find((e) => e.id === clerkUser.primaryEmailAddressId)
      ?.emailAddress ?? clerkUser.emailAddresses[0]?.emailAddress;
  if (!email) throw new Error("Missing email");

  const businessName =
    [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ").trim() ||
    email.split("@")[0] ||
    "Business";

  const [created] = await db
    .insert(users)
    .values({
      clerkUserId: userId,
      email: email.toLowerCase(),
      businessName,
      role: "owner",
    })
    .onConflictDoUpdate({
      target: users.email,
      set: { clerkUserId: userId },
    })
    .returning();

  return created;
}

