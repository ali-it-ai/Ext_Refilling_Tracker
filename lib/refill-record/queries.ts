import { RECORDS, STAGES, badReceived, notHanded, repairNeeded, requiredCylinders, shortPicked, stageOf, totalCylinders, type RefillRecord, type Stage } from "./data";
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

/** Work queues for the Pickup / Service / Delivery tabs. `view` picks a sub-list. */
export const QUEUES = {
  pickup: [
    { key: "todo", label: "Pickup pending", test: (x: RefillRecord) => stageOf(x) === "requirement" },
    { key: "short", label: "Kam mile (short)", test: (x: RefillRecord) => shortPicked(x) > 0, danger: true },
    { key: "done", label: "Picked", test: (x: RefillRecord) => !!x.receiptDate },
  ],
  service: [
    { key: "todo", label: "Service pending", test: (x: RefillRecord) => stageOf(x) === "picked" },
    { key: "repair", label: "Repair needed", test: (x: RefillRecord) => !!x.refillingDate && repairNeeded(x) > 0, danger: true },
    { key: "done", label: "Serviced", test: (x: RefillRecord) => !!x.refillingDate },
  ],
  delivery: [
    { key: "todo", label: "Dispatch pending", test: (x: RefillRecord) => stageOf(x) === "serviced" },
    { key: "out", label: "Out for delivery", test: (x: RefillRecord) => stageOf(x) === "dispatched" && !x.deliveryCheckedAt },
    { key: "mark", label: "Checklist done — status badlein", test: (x: RefillRecord) => stageOf(x) === "dispatched" && !!x.deliveryCheckedAt, danger: true },
    { key: "done", label: "Delivered", test: (x: RefillRecord) => x.deliveryStatus === "Delivered" },
  ],
} as const;
export type QueueName = keyof typeof QUEUES;

export function queryQueue(name: QueueName, p: Params) {
  const q = (p.q ?? "").trim().toLowerCase();
  const list = QUEUES[name] as readonly { key: string; label: string; test: (x: RefillRecord) => boolean; danger?: boolean }[];
  const base = RECORDS.filter((x) => !q || matches(x, q));
  const counts = Object.fromEntries(list.map((v) => [v.key, base.filter(v.test).length])) as Record<string, number>;
  const view = list.find((v) => v.key === p.view) ?? list[0];
  const rows = base.filter(view.test);
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const page = Math.min(pages, Math.max(1, Number(p.page) || 1));
  return { views: list, view: view.key, counts, rows: rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE), total: rows.length, page, pages };
}

export function getRecord(id: string): RefillRecord | undefined {
  return RECORDS.find((x) => x.id === id);
}

export { requiredCylinders, notHanded, stageOf };
