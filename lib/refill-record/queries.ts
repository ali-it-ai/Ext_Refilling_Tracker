import { DAYS, RECORDS, STAGES, dayISO, isoDay, type DayKey, badReceived, notHanded, repairNeeded, requiredCylinders, shortPicked, stageOf, totalCylinders, type RefillRecord, type Stage } from "./data";
import type { Params } from "@/lib/url";

export const PAGE_SIZE = 50;

function matches(x: RefillRecord, q: string) {
  return [String(x.srNo), x.receivedFrom, x.contactPerson, x.address, x.phone, x.broughtBy.name ?? "", x.technician ?? "", x.clientRep ?? "", x.deliveryBy ?? "", ...x.lines.flatMap((l) => [l.type, l.brand])].some((s) =>
    s.toLowerCase().includes(q),
  );
}

/** Filter / count / page — one SQL query (RLS-filtered) in the real app. */
export function queryRecords(p: Params, me: string) {
  const q = (p.q ?? "").trim().toLowerCase();
  const base = RECORDS.filter((x) => {
    if (q && !matches(x, q)) return false;
    if (p.type && !x.lines.some((l) => l.type === p.type)) return false;
    if (p.received && !x.lines.some((l) => l.condition === p.received)) return false;
    if (p.tech && x.technician !== p.tech) return false;
    if (p.brought && x.broughtBy.by !== p.brought) return false;
    if (p.mine === "1" && x.createdBy !== me) return false;
    if (p.repair === "1" && repairNeeded(x) === 0) return false;
    if (p.short === "1" && shortPicked(x) === 0) return false;
    if (p.refill === "pending" && stageOf(x) !== "picked") return false;
    if (p.from && x.reqDate.slice(0, 10) < p.from) return false;
    if (p.to && x.reqDate.slice(0, 10) > p.to) return false;
    return true;
  });
  const statusCounts: Record<string, number> = { all: base.length, Delivered: 0, Pending: 0 };
  const stageCounts = Object.fromEntries(STAGES.map((s) => [s, 0])) as Record<Stage, number>;
  for (const x of base) {
    statusCounts[x.deliveryStatus]++;
    stageCounts[stageOf(x)]++;
  }
  let rows = p.status ? base.filter((x) => x.deliveryStatus === p.status) : base;
  if (p.stage) rows = rows.filter((x) => stageOf(x) === p.stage);
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const page = Math.min(pages, Math.max(1, Number(p.page) || 1));
  return {
    rows: rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    total: rows.length,
    cylinders: rows.reduce((s, x) => s + totalCylinders(x), 0),
    statusCounts,
    stageCounts,
    repairCount: base.filter((x) => repairNeeded(x) > 0).length,
    shortCount: base.filter((x) => shortPicked(x) > 0).length,
    refillPending: stageCounts.picked,
    badCount: base.filter((x) => badReceived(x) > 0).length,
    page,
    pages,
  };
}

/**
 * Pickup & Delivery screens: the jobs planned for one day.
 * pickup → by planned pickup date; delivery → by planned delivery date.
 * Only the fields the field person needs (selected from the register).
 */
export function fieldJobs(kind: "pickup" | "delivery", day: DayKey, person?: string) {
  const d = DAYS.find((x) => x.key === day) ?? DAYS[1];
  const iso = dayISO(d.offset);
  const all = RECORDS.filter((x) => {
    const plan = kind === "pickup" ? x.pickupPlan : x.deliveryPlan;
    return !!plan && isoDay(plan) === iso && (kind === "delivery" || x.broughtBy.by === "team");
  }).sort((a, b) => a.srNo - b.srNo);
  const name = (x: RefillRecord) => (kind === "pickup" ? x.broughtBy.name : x.deliveryBy) ?? "—";
  const people = [...new Set(all.map(name))].sort();
  const rows = person ? all.filter((x) => name(x) === person) : all;
  const done = (x: RefillRecord) => (kind === "pickup" ? !!x.receiptDate : !!x.deliveryCheckedAt);
  return { day: d.key, iso, rows, people, name, done, doneCount: rows.filter(done).length };
}

export function getRecord(id: string): RefillRecord | undefined {
  return RECORDS.find((x) => x.id === id);
}

export { requiredCylinders, notHanded, stageOf };
