/** Indian money format: ₹45,600 · ₹4.56 L · ₹1.23 Cr */
export function inr(value: number, opts: { short?: boolean } = {}) {
  const n = Number(value) || 0;
  if (opts.short) {
    const abs = Math.abs(n);
    if (abs >= 1_00_00_000) return `₹${trim(n / 1_00_00_000)} Cr`;
    if (abs >= 1_00_000) return `₹${trim(n / 1_00_000)} L`;
  }
  return "₹" + Math.round(n).toLocaleString("en-IN");
}

function trim(n: number) {
  return n.toFixed(2).replace(/\.?0+$/, "");
}

export function num(value: number) {
  return (Number(value) || 0).toLocaleString("en-IN");
}

const IST = "Asia/Kolkata";

/** 03 Dec 2026 */
export function istDate(d: string | Date) {
  return new Date(d).toLocaleDateString("en-IN", {
    timeZone: IST,
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

/** 03 Dec, 10:45 am */
export function istDateTime(d: string | Date) {
  return new Date(d).toLocaleString("en-IN", {
    timeZone: IST,
    day: "2-digit",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

/** Today's date in IST as YYYY-MM-DD */
export function todayIST() {
  return new Date().toLocaleDateString("en-CA", { timeZone: IST });
}

/** Indian FY label for a date: FY 2026-27 */
export function fyLabel(d: Date = new Date()) {
  const y = d.getMonth() >= 3 ? d.getFullYear() : d.getFullYear() - 1;
  return `FY ${y}-${String((y + 1) % 100).padStart(2, "0")}`;
}

/** ISO date/time → YYYY-MM-DD (IST) for <input type="date"> */
export function dateInput(d: string | Date | null | undefined) {
  if (!d) return "";
  return new Date(d).toLocaleDateString("en-CA", { timeZone: IST });
}

/** "10:30 am" → "10:30" for <input type="time"> */
export function timeInput(t: string | null | undefined) {
  const m = t?.trim().match(/^(\d{1,2}):(\d{2})\s*(am|pm)?$/i);
  if (!m) return "";
  let h = Number(m[1]);
  if (m[3]) h = (h % 12) + (m[3].toLowerCase() === "pm" ? 12 : 0);
  return `${String(h).padStart(2, "0")}:${m[2]}`;
}
