import { sheetResponse } from "@/lib/excel";
import { RECORDS, fmtCap } from "@/lib/refill-record/data";

/** ?view=lines (one row per cylinder type, like the paper register) | cylinders (one row per cylinder) */
export async function GET(req: Request) {
  const sp = new URL(req.url).searchParams;
  const from = sp.get("from") ?? "";
  const to = sp.get("to") ?? "9999";
  const perCyl = sp.get("view") === "cylinders";
  const rows = RECORDS.filter((x) => x.receiptDate.slice(0, 10) >= from && x.receiptDate.slice(0, 10) <= to);
  const d = (v: string | null) => (v ? v.slice(0, 10) : "");

  const head = ["Sr. No.", "Date of receipt", "Received From", "Contact Person", "Type of cylinder", "Capacity", "No. (NOS)", "Condition (received)", "Cylinder brought by", "Refilling Date", "Powder used", "Name of technician"];
  const tail = ["Dispatch Date", "Client Representative", "Condition during handover", "Delivery status"];

  const data: (string | number)[][] = [];
  for (const x of rows) {
    const common = (l: (typeof x.lines)[number]) => [
      x.srNo, d(x.receiptDate), x.receivedFrom, x.contactPerson, l.type, fmtCap(l), l.nos, l.condition,
      x.broughtBy.by === "team" ? `${x.broughtBy.name} (our team)` : "By client",
      d(x.refillingDate), x.powderUsed ? `${x.powderUsed.qty} ${x.powderUsed.unit}` : "", x.technician ?? "",
    ];
    const end = [d(x.dispatchDate), x.clientRep ?? "", x.handoverCondition ? `${x.handoverCondition}${x.handoverOther ? ` — ${x.handoverOther}` : ""}` : "", x.deliveryStatus];
    for (const l of x.lines) {
      if (perCyl) {
        l.cylinders.forEach((c, j) => data.push([...common(l), j + 1, c.accessories.join(", "), c.work.join(", "), c.final, ...end]));
      } else {
        const uniq = (a: string[]) => [...new Set(a)].join(", ");
        const rep = l.cylinders.filter((c) => c.final === "Repair needed").length;
        data.push([...common(l), uniq(l.cylinders.flatMap((c) => c.accessories)), uniq(l.cylinders.flatMap((c) => c.work)), rep ? `${rep} Repair needed` : "Ok", ...end]);
      }
    }
  }
  const headers = perCyl
    ? [...head, "Cylinder #", "Accessories used", "Work performed", "Final condition", ...tail]
    : [...head, "Accessories used", "Work performed", "Final condition", ...tail];
  return sheetResponse(`refilling-record-${perCyl ? "per-cylinder" : "register"}-${from || "all"}.xlsx`, perCyl ? "Per cylinder" : "Register", headers, data);
}
