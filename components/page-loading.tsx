export default function PageLoading() {
  return (
    <div className="page-shell animate-pulse" aria-busy="true" aria-label="Loading">
      <div className="mb-3 h-7 w-56 rounded-md bg-muted" />
      <div className="mb-6 h-4 w-80 max-w-full rounded-md bg-muted" />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-24 rounded-xl border bg-card" />
        ))}
      </div>
      <div className="mt-6 h-64 rounded-xl border bg-card" />
    </div>
  );
}
