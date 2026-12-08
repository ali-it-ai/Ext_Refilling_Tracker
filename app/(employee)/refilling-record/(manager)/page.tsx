import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, ChevronDown, ChevronUp, PackageCheck, Truck } from "lucide-react";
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
  fmtCap,
  proofPhotos,
  stageOf,
  totalCylinders,
  type RefillRecord,
} from "@/lib/refill-record/data";
import { DAYS, type DayKey } from "@/lib/refill-record/data";
import { fieldJobs } from "@/lib/refill-record/queries";
import { FIELD_BASE, RECORD_BASE } from "@/lib/refill-record/tabs";
import { cn } from "@/lib/utils";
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

export default async function RecordDashboard({ searchParams }: { searchParams: Promise<{ period?: string; from?: string; to?: string; show?: string; day?: string }> }) {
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
    ...RECORDS.filter((x) => shortPicked(x) > 0 && x.deliveryStatus === "Pending").slice(0, 3).map((x) => ({ x, why: `${shortPicked(x)} kam mile pickup me`, tone: "red" as const })),
    ...RECORDS.filter((x) => stageOf(x) === "picked" && age(x) >= 1).slice(0, 3).map((x) => ({ x, why: "Refilling pending", tone: "yellow" as const })),
    ...pending.filter((x) => repairNeeded(x) > 0).slice(0, 3).map((x) => ({ x, why: `${repairNeeded(x)} repair needed`, tone: "red" as const })),
  ];
  const day = (DAYS.some((d) => d.key === sp.day) ? sp.day : "today") as DayKey;
  const show = sp.show === "pickup" || sp.show === "delivery" ? sp.show : null;
  const pk = fieldJobs("pickup", day), dl = fieldJobs("delivery", day);
  const keep = new URLSearchParams(Object.entries({ period: sp.period, from: sp.from, to: sp.to }).filter(([, v]) => v) as [string, string][]);
  const href = (patch: Record<string, string | null>) => {
    const q = new URLSearchParams(keep);
    const next = { show, day: day === "today" ? null : day, ...patch };
    for (const [k, v] of Object.entries(next)) if (v) q.set(k, v);
    const s = q.toString();
    return `${RECORD_BASE}${s ? `?${s}` : ""}#field`;
  };
  const panel = show === "pickup" ? pk : show === "delivery" ? dl : null;

  return (
    <>
      <PeriodBar base={RECORD_BASE} active={key} from={sp.from} to={sp.to} />
      <p className="mb-3 text-xs text-muted-foreground">
        {cur.label}: {istDate(cur.from)} – {istDate(new Date(cur.to.getTime() - 86_400_000))} · tulna: {prev.label}
      </p>

      <section id="field" className="mb-6 flex flex-col gap-3 scroll-mt-20">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold">Pickup &amp; Delivery — {DAYS.find((d) => d.key === day)!.label}</h2>
          <div className="flex gap-1.5">
            {DAYS.map((d) => (
              <Link key={d.key} href={href({ day: d.key === "today" ? null : d.key })} className={cn("min-h-9 rounded-full border px-3.5 py-1.5 text-sm font-medium", d.key === day ? "border-brand bg-brand text-white" : "bg-card hover:bg-accent")}>
                {d.label}
              </Link>
            ))}
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {(
            [
              ["pickup", "Pickup details", pk, PackageCheck, "picked"],
              ["delivery", "Delivery details", dl, Truck, "delivered"],
            ] as const
          ).map(([k, label, j, Ico, word]) => (
            <Link
              key={k}
              href={href({ show: show === k ? null : k })}
              aria-expanded={show === k}
              className={cn("flex items-center gap-4 rounded-xl border bg-card px-4 py-4 shadow-card hover:border-brand", show === k && "border-brand ring-2 ring-brand/30")}
            >
              <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand-text"><Ico className="size-6" /></span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="font-bold">{label}</span>
                <span className="text-sm text-muted-foreground">
                  {j.rows.length} jobs · <b className="text-success">{j.doneCount} {word}</b> · <b className={j.rows.length - j.doneCount ? "text-warning" : ""}>{j.rows.length - j.doneCount} pending</b>
                </span>
              </span>
              {show === k ? <ChevronUp className="size-5 text-muted-foreground" /> : <ChevronDown className="size-5 text-muted-foreground" />}
            </Link>
          ))}
        </div>
        {panel && show && (
          <div className="overflow-hidden rounded-xl border bg-card shadow-card">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5">
              <span className="text-sm font-semibold">{show === "pickup" ? "Pickup" : "Delivery"} list · {istDate(panel.iso)}</span>
              <Link href={`${FIELD_BASE}/${show}${day === "today" ? "" : `?day=${day}`}`} className="text-sm font-semibold text-brand-text hover:underline">
                {show === "pickup" ? "Pickup" : "Delivery"} person ki screen dekhein →
              </Link>
            </div>
            {panel.rows.length === 0 ? (
              <p className="px-4 py-6 text-center text-sm text-muted-foreground">Is din koi {show} nahi hai.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th className="num">Sr.</th>
                      <th>Client / address</th>
                      <th>{show === "pickup" ? "Pickup" : "Delivery"} by</th>
                      <th>Items</th>
                      <th className="num">Tick</th>
                      <th>Condition</th>
                      <th className="num">Photo</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {panel.rows.map((x) => {
                      const ok = panel.done(x);
                      const need = x.lines.reduce((s, l) => s + l.nos, 0);
                      const got = ok ? x.lines.reduce((s, l) => s + (show === "pickup" ? l.picked : l.handed), 0) : 0;
                      const cond = !ok ? "—" : show === "pickup" ? [...new Set(x.lines.map((l) => l.condition))].join(", ") : x.handoverCondition ?? "—";
                      return (
                        <tr key={x.id}>
                          <td className="num"><Link href={`${RECORD_BASE}/records/${x.id}`} className="font-semibold text-brand-text hover:underline">{x.srNo}</Link></td>
                          <td className="min-w-48">
                            <div className="font-semibold">{x.receivedFrom}</div>
                            <div className="text-xs text-muted-foreground">{x.address}</div>
                          </td>
                          <td>{panel.name(x)}</td>
                          <td className="min-w-40 text-xs">{x.lines.map((l) => `${l.type} ${fmtCap(l)} ×${l.nos}`).join(", ")}</td>
                          <td className={cn("num", ok && got < need && "gap")}>{ok ? `${got}/${need}` : `—/${need}`}</td>
                          <td className={cn(ok && cond !== "Ok" && cond !== "Good" && "gap")}>{cond}</td>
                          <td className={cn("num", ok && proofPhotos(x, show) === 0 && "gap")}>{ok ? (proofPhotos(x, show) || "missing") : "—"}</td>
                          <td>
                            <span className="flex items-center gap-2">
                              <Badge tone={ok ? "green" : "yellow"}>{ok ? (show === "pickup" ? "Picked" : "Delivered") : "Pending"}</Badge>
                              <Link href={`${RECORD_BASE}/register/${x.id}`} className="text-xs font-semibold text-brand-text hover:underline">Register</Link>
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </section>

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
              {attention.map(({ x, why, tone }) => (
                <li key={x.id + why}>
                  <Link href={`${RECORD_BASE}/register/${x.id}`} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3 text-sm hover:bg-accent">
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
