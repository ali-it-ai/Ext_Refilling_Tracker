import { BILLS, billTotal, type Bill } from "./data";
import type { Params } from "@/lib/url";

export const PAGE_SIZE = 50;

/** Filter / count / page — in the real app this is one SQL query (RLS-filtered). */
export function queryBills(p: Params, me: string) {
  const q = (p.q ?? "").trim().toLowerCase();
  const base = BILLS.filter((b) => {
    if (q && ![b.no, b.customer, b.site, b.mobile ?? "", b.createdBy, ...b.lines.map((l) => l.type)].some((s) => s.toLowerCase().includes(q))) return false;
    if (p.kind && b.kind !== p.kind) return false;
    if (p.mine === "1" && b.createdBy !== me) return false;
    if (p.photos === "missing" && b.photos > 0) return false;
    if (p.mobile === "missing" && b.mobile) return false;
    if (p.from && b.date < p.from) return false;
    if (p.to && b.date.slice(0, 10) > p.to) return false;
    return true;
  });
  const statusCounts: Record<string, number> = { all: base.length };
  for (const b of base) statusCounts[b.status] = (statusCounts[b.status] ?? 0) + 1;
  const rows = p.status ? base.filter((b) => b.status === p.status) : base;
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const page = Math.min(pages, Math.max(1, Number(p.page) || 1));
  return {
    rows: rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    total: rows.length,
    amount: rows.reduce((s, b) => s + billTotal(b), 0),
    statusCounts,
    missingPhotos: base.filter((b) => b.photos === 0).length,
    missingMobile: base.filter((b) => !b.mobile).length,
    page,
    pages,
  };
}

export function getBill(id: string): Bill | undefined {
  return BILLS.find((b) => b.id === id);
}
