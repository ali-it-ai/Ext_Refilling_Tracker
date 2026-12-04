import { DEMO_TODAY } from "./data";

export const PERIODS = [
  { key: "week", label: "This week" },
  { key: "month", label: "This month" },
  { key: "last-month", label: "Last month" },
  { key: "fy", label: "This FY" },
  { key: "last-fy", label: "Last FY" },
  { key: "custom", label: "Custom" },
] as const;

export type PeriodKey = (typeof PERIODS)[number]["key"];
export type Range = { from: Date; to: Date; label: string };

const day = 86_400_000;
const startOfMonth = (d: Date) => new Date(d.getFullYear(), d.getMonth(), 1);
const fyStart = (d: Date) => new Date(d.getMonth() >= 3 ? d.getFullYear() : d.getFullYear() - 1, 3, 1);

/** Current range + previous range of the same length ("vs pichla"). */
export function resolvePeriod(p: string | undefined, from?: string, to?: string): { key: PeriodKey; cur: Range; prev: Range } {
  const now = DEMO_TODAY;
  const end = new Date(now.getTime() + day);
  switch (p) {
    case "month": {
      const s = startOfMonth(now);
      return { key: "month", cur: { from: s, to: end, label: "This month" }, prev: { from: new Date(now.getFullYear(), now.getMonth() - 1, 1), to: new Date(now.getFullYear(), now.getMonth() - 1, now.getDate() + 1), label: "Last month (same days)" } };
    }
    case "last-month": {
      const s = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const e = startOfMonth(now);
      return { key: "last-month", cur: { from: s, to: e, label: "Last month" }, prev: { from: new Date(now.getFullYear(), now.getMonth() - 2, 1), to: s, label: "Month before" } };
    }
    case "fy": {
      const s = fyStart(now);
      return { key: "fy", cur: { from: s, to: end, label: "This FY" }, prev: { from: new Date(s.getFullYear() - 1, 3, 1), to: new Date(now.getFullYear() - 1, now.getMonth(), now.getDate() + 1), label: "Last FY (same days)" } };
    }
    case "last-fy": {
      const e = fyStart(now);
      const s = new Date(e.getFullYear() - 1, 3, 1);
      return { key: "last-fy", cur: { from: s, to: e, label: "Last FY" }, prev: { from: new Date(s.getFullYear() - 1, 3, 1), to: s, label: "FY before" } };
    }
    case "custom": {
      const f = from ? new Date(from) : startOfMonth(now);
      const t = to ? new Date(new Date(to).getTime() + day) : end;
      const len = Math.max(day, t.getTime() - f.getTime());
      return { key: "custom", cur: { from: f, to: t, label: "Custom" }, prev: { from: new Date(f.getTime() - len), to: f, label: "Previous" } };
    }
    default: {
      // "This week" is the default when the dashboard opens
      const s = new Date(now.getTime() - ((now.getDay() + 6) % 7) * day);
      s.setHours(0, 0, 0, 0);
      return { key: "week", cur: { from: s, to: end, label: "This week" }, prev: { from: new Date(s.getTime() - 7 * day), to: s, label: "Last week" } };
    }
  }
}

export function inRange(iso: string, r: Range) {
  const t = new Date(iso).getTime();
  return t >= r.from.getTime() && t < r.to.getTime();
}
