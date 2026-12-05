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
  shortPicked,
  stageOf,
  totalCylinders,
  type RefillRecord,
} from "@/lib/refill-record/data";
import { QUEUES } from "@/lib/refill-record/queries";
import { RECORD_BASE } from "@/lib/refill-record/tabs";
import { inRange, resolvePeriod, type Range } from "@/lib/refilling/period";

export const metadata: Metadata = { title: "Refilling Record dashboard" };

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const L = `${RECORD_BASE}/records`;
const iso = (d: Date) => d.toISOString().slice(0, 10);

const nos = (rows: RefillRecord[]) => rows.reduce((s, x) => s + totalCylinders(x), 0);
const received = (r: Range) => RECORDS.filter((x) => x.receiptDate && inRange(x.receiptDate, r));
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
    value: rc.reduce((s, x) => s + x.lines.filter((l) => l.type === t).reduce((a, l) => a + l.picked, 0), 0),
    href: `${L}?type=${t}&${range}`,
  })).sort((a, b) => b.value - a.value);

  const svc = fc.flatMap(allCylinders);
  const acc = ACCESSORIES.map((a) => ({ label: a, value: svc.filter((c) => c.accessories.includes(a)).length })).sort((a, b) => b.value - a.value);
  const work = WORKS.map((w) => ({ label: w, value: svc.filter((c) => c.work.includes(w)).length })).sort((a, b) => b.value - a.value);

  const condColor = { Ok: "var(--chart-good)", Damaged: "var(--chart-serious)", Leaking: "var(--chart-critical)" } as const;
  const cond = RECEIVED_CONDITIONS.map((c) => ({
    label: c,
    value: rc.reduce((s, x) => s + x.lines.filter((l) => l.condition === c).reduce((a, l) => a + l.picked, 0), 0),
    color: condColor[c],
    href: `${L}?received=${c}&${range}`,
  }));

  const techs = TECHS.map((t) => ({ label: t, value: nos(fc.filter((x) => x.technician === t)), href: `${L}?tech=${encodeURIComponent(t)}` })).sort((a, b) => b.value - a.value);

  const age = (x: RefillRecord) => daysBetween(x.receiptDate ?? x.reqDate, DEMO_TODAY);
  const attention = [
    ...RECORDS.filter((x) => stageOf(x) === "requirement").slice(0, 3).map((x) => ({ x, why: "Pickup pending", tone: "red" as const, to: "pickup" })),
    ...RECORDS.filter((x) => shortPicked(x) > 0 && x.deliveryStatus === "Pending").slice(0, 3).map((x) => ({ x, why: `${shortPicked(x)} kam mile — Sales dekhe`, tone: "red" as const, to: "pickup" })),
    ...RECORDS.filter((x) => stageOf(x) === "picked" && age(x) >= 1).slice(0, 3).map((x) => ({ x, why: "Service pending", tone: "yellow" as const, to: "service" })),
    ...RECORDS.filter((x) => stageOf(x) === "dispatched" && x.deliveryCheckedAt).slice(0, 3).map((x) => ({ x, why: "Checklist done — Delivered karein", tone: "yellow" as const, to: "delivery" })),
    ...pending.filter((x) => repairNeeded(x) > 0).slice(0, 3).map((x) => ({ x, why: `${repairNeeded(x)} repair needed`, tone: "red" as const, to: "service" })),
  ];
  const pipe = [
    { to: "pickup", q: QUEUES.pickup[0], step: "1 · Pickup" },
    { to: "service", q: QUEUES.service[0], step: "2 · Service" },
    { to: "delivery", q: QUEUES.delivery[0], step: "3 · Delivery" },
    { to: "delivery", q: QUEUES.delivery[1], step: "3 · Delivery", view: "out" },
    { to: "delivery", q: QUEUES.delivery[2], step: "3 · Delivery", view: "mark" },
  ].map((s) => ({ ...s, n: RECORDS.filter(s.q.test).length }));

  return (
    <>
      <PeriodBar base={RECORD_BASE} active={key} from={sp.from} to={sp.to} />
      <p className="mb-3 text-xs text-muted-foreground">
        {cur.label}: {istDate(cur.from)} – {istDate(new Date(cur.to.getTime() - 86_400_000))} · tulna: {prev.label}
      </p>

      <Section title="Abhi kahan kya atka hai (aaj tak)">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          {pipe.map((s) => (
            <Link key={s.q.label} href={`${RECORD_BASE}/${s.to}${s.view ? `?view=${s.view}` : ""}`} className="flex flex-col gap-0.5 rounded-xl border bg-card px-4 py-3 shadow-card hover:border-brand">
              <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{s.step}</span>
              <span className="text-2xl font-bold tabular-nums text-brand-text">{s.n}</span>
              <span className="text-sm">{s.q.label}</span>
            </Link>
          ))}
        </div>
      </Section>

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-6">
        <KpiCard label="Cylinders picked" value={num(nos(rc))} sub={`${rc.length} entries`} delta={pctDelta(nos(rc), nos(rp))} href={`${L}?${range}`} />
        <KpiCard label="Refilled / serviced" value={num(nos(fc))} sub="Refilling date in period" delta={pctDelta(nos(fc), nos(fp))} href={L} />
        <KpiCard label="Delivered" value={num(nos(dc))} sub="Handover done" delta={pctDelta(nos(dc), nos(dp))} href={`${L}?status=Delivered`} />
        <KpiCard label="Pending delivery" value={num(nos(pending))} sub={`${pending.length} entries · aaj tak`} href={`${L}?status=Pending`} />
        <KpiCard label="Repair needed" value={num(repairCur)} sub="After service" delta={pctDelta(repairCur, repairPrev)} upIsGood={false} href={`${L}?repair=1`} />
        <KpiCard label="Powder used" value={`${num(pwC)} kg`} sub="Total in period" delta={pctDelta(pwC, pwP)} href={L} />
      </div>

      <div className="mb-6 grid gap-4 lg:grid-cols-2">
        <ChartCard title="Picked vs delivered" sub="Cylinders · last 6 months · bar par click karein">
          <MonthColumns rows={months} aLabel="Picked" bLabel="Delivered" format={num} />
        </ChartCard>
        <ChartCard title="Cylinders picked by type" sub={cur.label}>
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
              {attention.map(({ x, why, tone, to }) => (
                <li key={x.id + why}>
                  <Link href={`${RECORD_BASE}/${to}/${x.id}`} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3 text-sm hover:bg-accent">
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
