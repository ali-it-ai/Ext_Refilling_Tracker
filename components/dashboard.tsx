import Link from "next/link";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { PERIODS, type PeriodKey } from "@/lib/refilling/period";
import { cn } from "@/lib/utils";

/** Period presets live in the URL (?period=…) */
export function PeriodBar({ base, active, from, to }: { base: string; active: PeriodKey; from?: string; to?: string }) {
  return (
    <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
      <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
        {PERIODS.map((p) => (
          <Link
            key={p.key}
            href={p.key === "month" ? base : `${base}?period=${p.key}`}
            scroll={false}
            className={cn(
              "inline-flex min-h-9 shrink-0 items-center rounded-full border px-3 text-sm font-medium",
              active === p.key ? "border-brand bg-brand text-white" : "bg-card hover:bg-accent",
            )}
          >
            {p.label}
          </Link>
        ))}
      </div>
      {active === "custom" && (
        <form action={base} className="flex flex-wrap items-center gap-2 text-sm">
          <input type="hidden" name="period" value="custom" />
          <input type="date" name="from" defaultValue={from} className="h-9 rounded-md border border-input bg-card px-2" aria-label="From" />
          <span className="text-muted-foreground">to</span>
          <input type="date" name="to" defaultValue={to} className="h-9 rounded-md border border-input bg-card px-2" aria-label="To" />
          <button className="h-9 rounded-md bg-brand px-3 font-semibold text-white">Apply</button>
        </form>
      )}
    </div>
  );
}

/** label · big value · sub line · delta vs previous period. Whole card links to the filtered list. */
export function KpiCard({
  label,
  value,
  sub,
  delta,
  upIsGood = true,
  href,
}: {
  label: string;
  value: string;
  sub?: string;
  delta?: number | null;
  upIsGood?: boolean;
  href: string;
}) {
  const good = delta == null || delta === 0 ? null : delta > 0 === upIsGood;
  const DeltaIcon = !delta ? Minus : delta > 0 ? ArrowUpRight : ArrowDownRight;
  return (
    <Link href={href} className="flex flex-col gap-1 rounded-xl border bg-card p-4 shadow-card transition hover:border-brand/40 hover:shadow-raised">
      <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</span>
      <span className="text-2xl font-bold tabular-nums text-brand-text">{value}</span>
      {sub && <span className="text-xs text-muted-foreground">{sub}</span>}
      {delta !== undefined && (
        <span className={cn("mt-auto inline-flex items-center gap-1 pt-1 text-xs font-semibold", good === null ? "text-muted-foreground" : good ? "text-success" : "text-danger")}>
          <DeltaIcon className="size-3.5" />
          {delta === null ? "new" : `${delta > 0 ? "+" : ""}${delta}%`} <span className="font-normal text-muted-foreground">vs pichla</span>
        </span>
      )}
    </Link>
  );
}

export function pctDelta(cur: number, prev: number): number | null {
  if (prev === 0) return cur === 0 ? 0 : null;
  return Math.round(((cur - prev) / prev) * 100);
}

export function ChartCard({ title, sub, children, className }: { title: string; sub?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("rounded-xl border bg-card p-4 shadow-card sm:p-5", className)}>
      <p className="font-bold">{title}</p>
      {sub && <p className="text-xs text-muted-foreground">{sub}</p>}
      <div className="mt-4">{children}</div>
    </div>
  );
}

/** Ranked horizontal bars — plain HTML/CSS, no chart library. */
export function RankedBars({ rows, color = "var(--chart-quoted)", format = (n: number) => String(n) }: {
  rows: { label: string; value: number; href?: string; color?: string }[];
  color?: string;
  format?: (n: number) => string;
}) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <ul className="flex flex-col gap-2.5">
      {rows.map((r) => {
        const inner = (
          <>
            <div className="mb-1 flex justify-between gap-2 text-sm">
              <span className="truncate">{r.label}</span>
              <span className="font-semibold tabular-nums">{format(r.value)}</span>
            </div>
            <div className="h-2.5 rounded-full" style={{ background: "var(--chart-track)" }}>
              <div className="h-full rounded-full" style={{ width: `${(r.value / max) * 100}%`, background: r.color ?? color }} />
            </div>
          </>
        );
        return (
          <li key={r.label} title={`${r.label}: ${format(r.value)}`}>
            {r.href ? <Link href={r.href} className="block rounded-md hover:opacity-80">{inner}</Link> : inner}
          </li>
        );
      })}
    </ul>
  );
}

/** Month columns with two series (e.g. billed vs collected). */
export function MonthColumns({ rows, aLabel, bLabel, format }: {
  rows: { label: string; a: number; b: number; href?: string }[];
  aLabel: string;
  bLabel: string;
  format: (n: number) => string;
}) {
  const max = Math.max(1, ...rows.flatMap((r) => [r.a, r.b]));
  return (
    <div>
      <div className="flex h-44 items-end gap-2 sm:gap-4">
        {rows.map((r) => (
          <Link key={r.label} href={r.href ?? "#"} className="flex h-full flex-1 flex-col items-center justify-end gap-1 hover:opacity-80">
            <div className="flex h-full w-full items-end justify-center gap-1">
              <div className="w-1/3 max-w-5 rounded-t" style={{ height: `${(r.a / max) * 100}%`, background: "var(--chart-quoted)" }} title={`${aLabel}: ${format(r.a)}`} />
              <div className="w-1/3 max-w-5 rounded-t" style={{ height: `${(r.b / max) * 100}%`, background: "var(--chart-won)" }} title={`${bLabel}: ${format(r.b)}`} />
            </div>
            <span className="text-xs text-muted-foreground">{r.label}</span>
          </Link>
        ))}
      </div>
      <div className="mt-3 flex gap-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm" style={{ background: "var(--chart-quoted)" }} /> {aLabel}</span>
        <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm" style={{ background: "var(--chart-won)" }} /> {bLabel}</span>
      </div>
    </div>
  );
}
