import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, Download } from "lucide-react";
import { ChartCard, KpiCard, MonthColumns, PeriodBar, RankedBars, pctDelta } from "@/components/dashboard";
import { Section } from "@/components/page";
import { Badge } from "@/components/ui/badge";
import { LinkButton } from "@/components/ui/button";
import { inr, istDate, num } from "@/lib/format";
import { BILLS, BILL_STATUS, DEMO_TODAY, EXT_TYPES, billTotal, cylinders, signMissing } from "@/lib/refilling/data";
import { inRange, resolvePeriod } from "@/lib/refilling/period";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Refilling dashboard" };

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export default async function RefillingDashboard({ searchParams }: { searchParams: Promise<{ period?: string; from?: string; to?: string }> }) {
  const [sp, user] = await Promise.all([searchParams, requireUser()]);
  const { key, cur, prev } = resolvePeriod(sp.period, sp.from, sp.to);
  const money = user.seeRates;
  const live = BILLS.filter((b) => b.status !== "cancelled");
  const inCur = live.filter((b) => inRange(b.date, cur));
  const inPrev = live.filter((b) => inRange(b.date, prev));

  const sum = (rows: typeof live, f: (b: (typeof live)[number]) => number) => rows.reduce((s, b) => s + f(b), 0);
  const k = {
    cyl: [sum(inCur, cylinders), sum(inPrev, cylinders)],
    bills: [inCur.length, inPrev.length],
    billed: [sum(inCur, billTotal), sum(inPrev, billTotal)],
    paid: [sum(inCur.filter((b) => b.status === "paid"), billTotal), sum(inPrev.filter((b) => b.status === "paid"), billTotal)],
    noPhoto: [inCur.filter((b) => b.photos === 0).length, inPrev.filter((b) => b.photos === 0).length],
  };
  const overdue = live.filter((b) => b.status === "overdue");
  const overdueAmt = sum(overdue, billTotal);
  const range = `from=${cur.from.toISOString().slice(0, 10)}&to=${new Date(cur.to.getTime() - 1).toISOString().slice(0, 10)}`;

  // last 6 months: billed vs collected
  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(DEMO_TODAY.getFullYear(), DEMO_TODAY.getMonth() - 5 + i, 1);
    const e = new Date(d.getFullYear(), d.getMonth() + 1, 1);
    const rows = live.filter((b) => inRange(b.date, { from: d, to: e, label: "" }));
    return {
      label: MONTHS[d.getMonth()],
      a: money ? sum(rows, billTotal) : sum(rows, cylinders),
      b: money ? sum(rows.filter((b) => b.status === "paid"), billTotal) : rows.filter((b) => b.status === "paid").reduce((s, b) => s + cylinders(b), 0),
      href: `/refilling/bills?from=${d.toISOString().slice(0, 10)}&to=${new Date(e.getTime() - 86_400_000).toISOString().slice(0, 10)}`,
    };
  });

  const byType = EXT_TYPES.map((t) => ({
    label: t,
    value: inCur.reduce((s, b) => s + b.lines.filter((l) => l.type === t).reduce((x, l) => x + l.qty, 0), 0),
    href: `/refilling/bills?q=${encodeURIComponent(t)}&${range}`,
  })).sort((a, b) => b.value - a.value);

  const custMap = new Map<string, number>();
  for (const b of inCur) custMap.set(b.clientName, (custMap.get(b.clientName) ?? 0) + (money ? billTotal(b) : cylinders(b)));
  const topCustomers = [...custMap.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([label, value]) => ({ label, value, href: `/refilling/bills?q=${encodeURIComponent(label)}&${range}` }));

  const ageing = [
    { label: "0–30 days", min: 0, max: 30, color: "var(--chart-good)" },
    { label: "31–60 days", min: 31, max: 60, color: "var(--chart-warn)" },
    { label: "61–90 days", min: 61, max: 90, color: "var(--chart-serious)" },
    { label: "90+ days", min: 91, max: 99999, color: "var(--chart-critical)" },
  ].map((a) => {
    const rows = live.filter((b) => {
      if (b.status !== "sent" && b.status !== "overdue") return false;
      const age = Math.floor((DEMO_TODAY.getTime() - new Date(b.date).getTime()) / 86_400_000);
      return age >= a.min && age <= a.max;
    });
    return { label: a.label, value: money ? sum(rows, billTotal) : rows.length, color: a.color, href: "/refilling/bills?status=overdue" };
  });

  const fmt = (n: number) => (money ? inr(n, { short: true }) : num(n));
  const attention = [
    ...overdue.slice(0, 4).map((b) => ({ b, why: "Payment overdue", tone: "red" as const })),
    ...live.filter((b) => b.status === "draft").slice(0, 3).map((b) => ({ b, why: "Draft — send nahi hua", tone: "yellow" as const })),
    ...live.filter((b) => !b.delivery).slice(0, 3).map((b) => ({ b, why: "Delivery pending", tone: "yellow" as const })),
    ...live.filter(signMissing).slice(0, 3).map((b) => ({ b, why: "Signature missing", tone: "yellow" as const })),
    ...live.filter((b) => b.photos === 0).slice(0, 2).map((b) => ({ b, why: "Photo missing", tone: "yellow" as const })),
  ];

  return (
    <>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <PeriodBar base="/refilling" active={key} from={sp.from} to={sp.to} />
        <LinkButton href={`/api/refilling/export/bills?${range}`} variant="outline" size="sm" prefetch={false}>
          <Download /> Excel
        </LinkButton>
      </div>
      <p className="mb-3 text-xs text-muted-foreground">
        {cur.label}: {istDate(cur.from)} – {istDate(new Date(cur.to.getTime() - 86_400_000))} · tulna: {prev.label}
      </p>

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-6">
        <KpiCard label="Cylinders refilled" value={num(k.cyl[0])} sub={`${num(k.cyl[1])} pichle period me`} delta={pctDelta(k.cyl[0], k.cyl[1])} href={`/refilling/bills?${range}`} />
        <KpiCard label="Bills made" value={num(k.bills[0])} sub="Challan / invoice slips" delta={pctDelta(k.bills[0], k.bills[1])} href={`/refilling/bills?${range}`} />
        {money && <KpiCard label="Billed" value={inr(k.billed[0], { short: true })} sub="Incl. GST" delta={pctDelta(k.billed[0], k.billed[1])} href={`/refilling/bills?${range}`} />}
        {money && <KpiCard label="Collected" value={inr(k.paid[0], { short: true })} sub="Paid bills" delta={pctDelta(k.paid[0], k.paid[1])} href={`/refilling/bills?status=paid&${range}`} />}
        <KpiCard label="Overdue" value={money ? inr(overdueAmt, { short: true }) : num(overdue.length)} sub={`${overdue.length} invoices · aaj tak`} href="/refilling/bills?status=overdue" />
        <KpiCard label="Photo missing" value={num(k.noPhoto[0])} sub="Bills without proof" delta={pctDelta(k.noPhoto[0], k.noPhoto[1])} upIsGood={false} href={`/refilling/bills?photos=missing&${range}`} />
      </div>

      <div className="mb-6 grid gap-4 lg:grid-cols-2">
        <ChartCard title={money ? "Billed vs collected" : "Cylinders billed vs paid"} sub="Last 6 months · bar par click karein">
          <MonthColumns rows={months} aLabel={money ? "Billed" : "Billed"} bLabel={money ? "Collected" : "Paid"} format={fmt} />
        </ChartCard>
        <ChartCard title="Cylinders by type" sub={cur.label}>
          <RankedBars rows={byType} format={num} />
        </ChartCard>
        <ChartCard title="Top customers" sub={`${cur.label} · ${money ? "₹ incl. GST" : "cylinders"}`}>
          <RankedBars rows={topCustomers} color="var(--chart-won)" format={fmt} />
        </ChartCard>
        <ChartCard title="Outstanding ageing" sub={money ? "Unpaid invoices, ₹" : "Unpaid bills, count"}>
          <RankedBars rows={ageing} format={fmt} />
        </ChartCard>
      </div>

      <Section title="Attention — kis par kaam karna hai">
        {attention.length === 0 ? (
          <p className="text-sm text-muted-foreground">Sab theek hai.</p>
        ) : (
          <div className="overflow-hidden rounded-xl border bg-card shadow-card">
            <ul className="divide-y">
              {attention.map(({ b, why, tone }) => (
                <li key={b.id + why}>
                  <Link href={`/refilling/bills/${b.id}`} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3 text-sm hover:bg-accent">
                    <AlertTriangle className={tone === "red" ? "size-4 text-danger" : "size-4 text-warning"} />
                    <span className="font-semibold">S. No. {b.sNo}</span>
                    <span className="text-muted-foreground">{b.clientName}</span>
                    <Badge tone={tone} className="ml-auto">{why}</Badge>
                    <Badge tone={BILL_STATUS[b.status].tone}>{BILL_STATUS[b.status].label}</Badge>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Section>
    </>
  );
}
