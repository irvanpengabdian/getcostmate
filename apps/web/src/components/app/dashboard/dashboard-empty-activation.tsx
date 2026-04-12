import Link from "next/link";

type DashboardEmptyActivationProps = {
  title: string;
  description: string;
  actionHref: string;
  actionLabel: string;
};

function GhostBars() {
  return (
    <div className="pointer-events-none space-y-2.5 py-1" aria-hidden>
      {[72, 58, 84, 46].map((w, i) => (
        <div
          key={i}
          className="h-3 rounded-md bg-muted/55 animate-pulse"
          style={{
            width: `${w}%`,
            animationDelay: `${i * 150}ms`,
          }}
        />
      ))}
    </div>
  );
}

/**
 * Empty state with ghost layout + primary activation (ledger → concierge).
 */
export function DashboardEmptyActivation({
  title,
  description,
  actionHref,
  actionLabel,
}: DashboardEmptyActivationProps) {
  return (
    <div className="relative overflow-hidden rounded-xl bg-card p-5 shadow-[0_20px_36px_-12px_rgba(25,28,30,0.06)]">
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-xl"
        aria-hidden
      >
        <div
          className="absolute top-0 h-full w-[42%] bg-gradient-to-r from-transparent via-white/55 to-transparent"
          style={{
            animation: "dashboard-shimmer 2.8s ease-in-out infinite",
          }}
        />
      </div>
      <div className="relative">
        <GhostBars />
        <p className="mt-4 font-[var(--font-heading)] text-sm font-bold text-foreground">
          {title}
        </p>
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>
        <Link
          href={actionHref}
          className="mt-4 inline-flex h-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#1a365d] to-[#002045] px-4 text-sm font-bold text-white transition-opacity hover:opacity-90 active:scale-[0.98] font-[var(--font-heading)]"
        >
          {actionLabel}
        </Link>
      </div>
    </div>
  );
}
