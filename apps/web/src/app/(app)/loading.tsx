export default function AppLoading() {
  return (
    <div className="mx-auto max-w-md px-6 pb-32 pt-24">
      <div className="mb-8 animate-pulse space-y-4">
        <div className="h-8 w-48 rounded-lg bg-muted" />
        <div className="h-12 w-full rounded-xl bg-muted" />
      </div>
      <div className="space-y-4">
        <div className="h-28 rounded-xl bg-muted" />
        <div className="h-28 rounded-xl bg-muted" />
        <div className="h-28 rounded-xl bg-muted" />
      </div>
    </div>
  );
}
