import Link from "next/link";
import { Search, X } from "lucide-react";
import { hrefWith, type Params } from "@/lib/url";
import { cn } from "@/lib/utils";

/** Status / filter chip with a count. Active = brand. */
export function Chip({ href, active, label, count, tone }: { href: string; active?: boolean; label: string; count?: number; tone?: "danger" }) {
  return (
    <Link
      href={href}
      scroll={false}
      aria-current={active ? "true" : undefined}
      className={cn(
        "inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 text-sm font-medium whitespace-nowrap transition-colors",
        active ? "border-brand bg-brand text-white" : tone === "danger" ? "border-danger/30 bg-danger-bg text-danger hover:border-danger/60" : "bg-card hover:bg-accent",
      )}
    >
      {label}
      {count !== undefined && (
        <span className={cn("rounded-full px-1.5 text-xs font-semibold tabular-nums", active ? "bg-white/20" : "bg-muted text-muted-foreground")}>{count}</span>
      )}
    </Link>
  );
}

/** One search box (q=) — matches all text columns. Keeps other filters as hidden inputs. */
export function SearchForm({ base, params, placeholder }: { base: string; params: Params; placeholder: string }) {
  return (
    <form action={base} className="flex w-full gap-2 sm:max-w-md" role="search">
      {Object.entries(params).map(([k, v]) => (k === "q" || k === "page" || !v ? null : <input key={k} type="hidden" name={k} value={v} />))}
      <label className="relative flex-1">
        <span className="sr-only">Search</span>
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <input
          name="q"
          defaultValue={params.q ?? ""}
          placeholder={placeholder}
          className="h-11 w-full rounded-full border border-input bg-card pr-4 pl-9 text-sm outline-none focus:border-brand focus:ring-[3px] focus:ring-brand/20 md:h-10"
        />
      </label>
      <button className="h-11 rounded-full bg-brand px-4 text-sm font-semibold text-white md:h-10">Search</button>
    </form>
  );
}

/** Active filter chips with ✕ + "Sab filter hatayein" */
export function ActiveFilters({ base, params, labels }: { base: string; params: Params; labels: Record<string, (v: string) => string> }) {
  const active = Object.entries(params).filter(([k, v]) => v && k in labels);
  if (active.length === 0) return null;
  return (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      {active.map(([k, v]) => (
        <Link key={k} href={hrefWith(base, params, { [k]: undefined })} scroll={false} className="inline-flex items-center gap-1 rounded-full bg-brand-soft px-2.5 py-1 font-medium text-brand-text hover:bg-brand-soft/70">
          {labels[k](v!)} <X className="size-3.5" />
        </Link>
      ))}
      <Link href={base} className="font-semibold text-brand-text hover:underline">
        Sab filter hatayein
      </Link>
    </div>
  );
}

export function Pager({ base, params, page, pages }: { base: string; params: Params; page: number; pages: number }) {
  if (pages <= 1) return null;
  return (
    <div className="mt-4 flex items-center justify-between text-sm">
      <span className="text-muted-foreground">Page {page} of {pages}</span>
      <div className="flex gap-2">
        {page > 1 && <Link href={hrefWith(base, params, { page: String(page - 1) })} className="rounded-md border bg-card px-3 py-2 font-semibold hover:bg-accent">← Prev</Link>}
        {page < pages && <Link href={hrefWith(base, params, { page: String(page + 1) })} className="rounded-md border bg-card px-3 py-2 font-semibold hover:bg-accent">Next →</Link>}
      </div>
    </div>
  );
}
