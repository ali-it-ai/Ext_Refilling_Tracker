import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { ChartCard, KpiCard, MonthColumns, PeriodBar, RankedBars, pctDelta } from "@/components/dashboard";
import { Section } from "@/components/page";
import { Badge } from "@/components/ui/badge";
import { istDate, num } from "@/lib/format";
import {
  ACCESSORIES,
  DEMO_TODAY,
  EXT_TYPES,
  RECORDS,
  RECEIVED_CONDITIONS,
  TECHS,
  WORKS,
  allCylinders,
  daysBetween,
  repairNeeded,
  totalCylinders,
  type RefillRecord,
} from "@/lib/refill-record/data";
import { RECORD_BASE } from "@/lib/refill-record/tabs";
import { inRange, resolvePeriod, type Range } from "@/lib/refilling/period";

export const metadata: Metadata = { title: "Refilling Record dashboard" };

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const L = `${RECORD_BASE}/records`;
const iso = (d: Date) => d.toISOString().slice(0, 10);

const nos = (rows: RefillRecord[]) => rows.reduce((s, x) => s + totalCylinders(x), 0);
const received = (r: Range) => RECORDS.filter((x) => inRange(x.receiptDate, r));
const refilled = (r: Range) => RECORDS.filter((x) => x.refillingDate && inRange(x.refillingDate, r));
const delivered = (r: Range) => RECORDS.filter((x) => x.deliveryStatus === "Delivered" && x.dispatchDate && inRange(x.dispatchDate, r));
const powderKg = (rows: RefillRecord[]) =>
  rows.reduce((s, x) => s + (x.powderUsed ? (x.powderUsed.unit === "g" ? x.powderUsed.qty / 1000 : x.powderUsed.unit === "kg" ? x.powderUsed.qty : 0) : 0), 0);

export default async function RecordDashboard({ searchParams }: { searchParams: Promise<{ period?: string; from?: string; to?: string }> }) {
  const sp = await searchParams;
  const { key, cur, prev } = resolvePeriod(sp.period, sp.from, sp.to);
  const range = `from=${iso(cur.from)}&to=${iso(new Date(cur.to.getTime() - 1))}`;

  const rc = received(cur), rp = received(prev);
  const fc = refilled(cur), fp = refilled(prev);
  const dc = delivered(cur), dp = delivered(prev);
  const pending = RECORDS.filter((x) => x.deliveryStatus === "Pending");
  const repairCur = fc.reduce((s, x) => s + repairNeeded(x), 0);
  const repairPrev = fp.reduce((s, x) => s + repairNeeded(x), 0);
  const pwC = Math.round(powderKg(fc) * 10) / 10, pwP = Math.round(powderKg(fp) * 10) / 10;

  // last 6 months: received vs delivered (cylinders)
  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(DEMO_TODAY.getFullYear(), DEMO_TODAY.getMonth() - 5 + i, 1);
    const e = new Date(d.getFullYear(), d.getMonth() + 1, 1);
    const r: Range = { from: d, to: e, label: "" };
    return { label: MONTHS[d.getMonth()], a: nos(received(r)), b: nos(delivered(r)), href: `${L}?from=${iso(d)}&to=${iso(new Date(e.getTime() - 86_400_000))}` };
  });

  const byType = EXT_TYPES.map((t) => ({
    label: t,
    value: rc.reduce((s, x) => s + x.lines.filter((l) => l.type === t).reduce((a, l) => a + l.nos, 0), 0),
    href: `${L}?type=${t}&${range}`,
  })).sort((a, b) => b.value - a.value);

  const svc = fc.flatMap(allCylinders);
  const acc = ACCESSORIES.map((a) => ({ label: a, value: svc.filter((c) => c.accessories.includes(a)).length })).sort((a, b) => b.value - a.value);
  const work = WORKS.map((w) => ({ label: w, value: svc.filter((c) => c.work.includes(w)).length })).sort((a, b) => b.value - a.value);

  const condColor = { Ok: "var(--chart-good)", Damaged: "var(--chart-serious)", Leaking: "var(--chart-critical)" } as const;
  const cond = RECEIVED_CONDITIONS.map((c) => ({
    label: c,
    value: rc.reduce((s, x) => s + x.lines.filter((l) => l.condition === c).reduce((a, l) => a + l.nos, 0), 0),
    color: condColor[c],
    href: `${L}?received=${c}&${range}`,
  }));

  const techs = TECHS.map((t) => ({ label: t, value: nos(fc.filter((x) => x.technician === t)), href: `${L}?tech=${encodeURIComponent(t)}` })).sort((a, b) => b.value - a.value);

  const age = (x: RefillRecord) => daysBetween(x.receiptDate, DEMO_TODAY);
  const attention = [
    ...pending.filter((x) => age(x) > 7).slice(0, 4).map((x) => ({ x, why: `${age(x)} din se pending`, tone: "red" as const })),
    ...RECORDS.filter((x) => !x.refillingDate && age(x) >= 1).slice(0, 3).map((x) => ({ x, why: "Refilling pending", tone: "yellow" as const })),
    ...pending.filter((x) => repairNeeded(x) > 0).slice(0, 3).map((x) => ({ x, why: `${repairNeeded(x)} repair needed`, tone: "red" as const })),
    ...rc.filter((x) => x.lines.some((l) => l.condition === "Leaking")).slice(0, 2).map((x) => ({ x, why: "Leaking received", tone: "yellow" as const })),
  ];

  return (
    <>
      <PeriodBar base={RECORD_BASE} active={key} from={sp.from} to={sp.to} />
      <p className="mb-3 text-xs text-muted-foreground">
        {cur.label}: {istDate(cur.from)} – {istDate(new Date(cur.to.getTime() - 86_400_000))} · tulna: {prev.label}
      </p>

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-6">
        <KpiCard label="Cylinders received" value={num(nos(rc))} sub={`${rc.length} entries`} delta={pctDelta(nos(rc), nos(rp))} href={`${L}?${range}`} />
        <KpiCard label="Refilled / serviced" value={num(nos(fc))} sub="Refilling date in period" delta={pctDelta(nos(fc), nos(fp))} href={L} />
        <KpiCard label="Delivered" value={num(nos(dc))} sub="Handover done" delta={pctDelta(nos(dc), nos(dp))} href={`${L}?status=Delivered`} />
        <KpiCard label="Pending delivery" value={num(nos(pending))} sub={`${pending.length} entries · aaj tak`} href={`${L}?status=Pending`} />
        <KpiCard label="Repair needed" value={num(repairCur)} sub="After service" delta={pctDelta(repairCur, repairPrev)} upIsGood={false} href={`${L}?repair=1`} />
        <KpiCard label="Powder used" value={`${num(pwC)} kg`} sub="Total in period" delta={pctDelta(pwC, pwP)} href={L} />
      </div>

      <div className="mb-6 grid gap-4 lg:grid-cols-2">
        <ChartCard title="Received vs delivered" sub="Cylinders · last 6 months · bar par click karein">
          <MonthColumns rows={months} aLabel="Received" bLabel="Delivered" format={num} />
        </ChartCard>
        <ChartCard title="Cylinders received by type" sub={cur.label}>
          <RankedBars rows={byType} format={num} />
        </ChartCard>
        <ChartCard title="Condition when received" sub={`${cur.label} · cylinders`}>
          <RankedBars rows={cond} format={num} />
        </ChartCard>
        <ChartCard title="Technician workload" sub={`${cur.label} · cylinders serviced`}>
          <RankedBars rows={techs} color="var(--chart-won)" format={num} />
        </ChartCard>
        <ChartCard title="Work performed" sub={`${cur.label} · cylinders`}>
          <RankedBars rows={work} format={num} />
        </ChartCard>
        <ChartCard title="Accessories used" sub={`${cur.label} · pieces`}>
          <RankedBars rows={acc} color="var(--chart-won)" format={num} />
        </ChartCard>
      </div>

      <Section title="Attention — kis par kaam karna hai">
        {attention.length === 0 ? (
          <p className="text-sm text-muted-foreground">Sab theek hai.</p>
        ) : (
          <div className="overflow-hidden rounded-xl border bg-card shadow-card">
            <ul className="divide-y">
              {attention.map(({ x, why, tone }) => (
                <li key={x.id + why}>
                  <Link href={`${RECORD_BASE}/records/${x.id}`} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3 text-sm hover:bg-accent">
                    <AlertTriangle className={tone === "red" ? "size-4 text-danger" : "size-4 text-warning"} />
                    <span className="font-semibold">Sr. No. {x.srNo}</span>
                    <span className="text-muted-foreground">{x.receivedFrom} · {totalCylinders(x)} NOS</span>
                    <Badge tone={tone} className="ml-auto">{why}</Badge>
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
