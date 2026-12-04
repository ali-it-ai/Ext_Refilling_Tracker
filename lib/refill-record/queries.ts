import { RECORDS, repairNeeded, badReceived, stageOf, type RefillRecord } from "./data";
import type { Params } from "@/lib/url";

export const PAGE_SIZE = 50;

/** Filter / count / page — one SQL query (RLS-filtered) in the real app. */
export function queryRecords(p: Params, me: string) {
  const q = (p.q ?? "").trim().toLowerCase();
  const base = RECORDS.filter((x) => {
    if (
      q &&
      ![String(x.srNo), x.receivedFrom, x.contactPerson, x.broughtBy.name ?? "", x.technician ?? "", x.clientRep ?? "", ...x.lines.map((l) => l.type)].some((s) =>
        s.toLowerCase().includes(q),
      )
    )
      return false;
    if (p.type && !x.lines.some((l) => l.type === p.type)) return false;
    if (p.received && !x.lines.some((l) => l.condition === p.received)) return false;
    if (p.tech && x.technician !== p.tech) return false;
    if (p.brought && x.broughtBy.by !== p.brought) return false;
    if (p.mine === "1" && x.createdBy !== me) return false;
    if (p.repair === "1" && repairNeeded(x) === 0) return false;
    if (p.refill === "pending" && x.refillingDate) return false;
    if (p.from && x.receiptDate.slice(0, 10) < p.from) return false;
    if (p.to && x.receiptDate.slice(0, 10) > p.to) return false;
    return true;
  });
  const statusCounts: Record<string, number> = { all: base.length, Delivered: 0, Pending: 0 };
  for (const x of base) statusCounts[x.deliveryStatus]++;
  const rows = p.status ? base.filter((x) => x.deliveryStatus === p.status) : base;
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const page = Math.min(pages, Math.max(1, Number(p.page) || 1));
  return {
    rows: rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    total: rows.length,
    cylinders: rows.reduce((s, x) => s + x.lines.reduce((t, l) => t + l.nos, 0), 0),
    statusCounts,
    repairCount: base.filter((x) => repairNeeded(x) > 0).length,
    refillPending: base.filter((x) => !x.refillingDate).length,
    badCount: base.filter((x) => badReceived(x) > 0).length,
    page,
    pages,
  };
}

export function getRecord(id: string): RefillRecord | undefined {
  return RECORDS.find((x) => x.id === id);
}

export { stageOf };
