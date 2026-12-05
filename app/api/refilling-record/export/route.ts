import { sheetResponse } from "@/lib/excel";
import { RECORDS, fmtCap } from "@/lib/refill-record/data";
import { getUser } from "@/lib/session";

/** ?view=lines (one row per cylinder type, like the paper register) | cylinders (one row per cylinder) */
export async function GET(req: Request) {
  const user = await getUser();
  if (!user || (user.recordRole !== "admin" && user.recordRole !== "manager")) return new Response("No access", { status: 403 });
  const sp = new URL(req.url).searchParams;
  const from = sp.get("from") ?? "";
  const to = sp.get("to") ?? "9999";
  const perCyl = sp.get("view") === "cylinders";
  const rows = RECORDS.filter((x) => x.reqDate.slice(0, 10) >= from && x.reqDate.slice(0, 10) <= to);
  const d = (v: string | null) => (v ? v.slice(0, 10) : "");

  const head = ["Sr. No.", "Requirement date", "Sales person", "Client", "Address", "Contact Person", "Contact number", "Type of cylinder", "Brand", "Capacity", "NOS required", "Condition", "Pickup by", "Pickup date", "NOS picked", "Refilling Date", "Powder used", "Name of technician"];
  const tail = ["Dispatch Date", "Client Representative", "Delivery person", "Vehicle", "NOS handed over", "Condition during handover", "Delivery status"];

  const data: (string | number)[][] = [];
  for (const x of rows) {
    const common = (l: (typeof x.lines)[number]) => [
      x.srNo, d(x.reqDate), x.salesBy, x.receivedFrom, x.address, x.contactPerson, x.phone, l.type, l.brand, fmtCap(l), l.nos, l.condition,
      x.broughtBy.by === "team" ? `${x.broughtBy.name} (our team)` : "By client",
      d(x.receiptDate), x.receiptDate ? l.picked : "",
      d(x.refillingDate), x.powderUsed ? `${x.powderUsed.qty} ${x.powderUsed.unit}` : "", x.technician ?? "",
    ];
    const end = (l: (typeof x.lines)[number]) => [d(x.dispatchDate), x.clientRep ?? "", x.deliveryBy ?? "", x.vehicle ?? "", x.deliveryCheckedAt ? l.handed : "", x.handoverCondition ? `${x.handoverCondition}${x.handoverOther ? ` — ${x.handoverOther}` : ""}` : "", x.deliveryStatus];
    for (const l of x.lines) {
      if (perCyl) {
        l.cylinders.forEach((c, j) => data.push([...common(l), j + 1, c.accessories.join(", "), c.work.join(", "), c.final, ...end(l)]));
      } else {
        const uniq = (a: string[]) => [...new Set(a)].join(", ");
        const rep = l.cylinders.filter((c) => c.final === "Repair needed").length;
        data.push([...common(l), uniq(l.cylinders.flatMap((c) => c.accessories)), uniq(l.cylinders.flatMap((c) => c.work)), rep ? `${rep} Repair needed` : "Ok", ...end(l)]);
      }
    }
  }
  const headers = perCyl
    ? [...head, "Cylinder #", "Accessories used", "Work performed", "Final condition", ...tail]
    : [...head, "Accessories used", "Work performed", "Final condition", ...tail];
  return sheetResponse(`refilling-record-${perCyl ? "per-cylinder" : "register"}-${from || "all"}.xlsx`, perCyl ? "Per cylinder" : "Register", headers, data);
}
