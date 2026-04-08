import { BottomNav } from "@/components/app/bottom-nav";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-[#f8f9fa] pb-28 dark:bg-background">
      <div className="flex flex-1 flex-col">{children}</div>
      <BottomNav />
    </div>
  );
}

