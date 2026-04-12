import { auth } from "@clerk/nextjs/server";

import { CostMateLanding } from "@/components/landing/costmate-landing";

export default async function Home() {
  const { userId } = await auth();

  return <CostMateLanding signedIn={Boolean(userId)} />;
}
