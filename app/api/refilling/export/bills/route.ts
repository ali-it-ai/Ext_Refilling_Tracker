import { getUser } from "@/lib/session";
import { sheetResponse } from "@/lib/excel";
import { BILLS, BILL_STATUS, billTotal, cylinders } from "@/lib/refilling/data";

export async function GET(req: Request) {
  const user = await getUser();
  if (!user || user.refillRole === "none") return new Response("No access", { status: 403 });
  const sp = new URL(req.url).searchParams;
  const from = sp.get("from") ?? "";
  const to = sp.get("to") ?? "9999";
  const rows = BILLS.filter((b) => b.date.slice(0, 10) >= from && b.date.slice(0, 10) <= to);
  const money = user.seeRates; // money columns hidden without the right
  const headers = ["Bill no.", "Type", "Date", "Customer", "Site", "Mobile", "Cylinders", ...(money ? ["Amount", "GST", "Total"] : []), "Photos", "Status", "Created by"];
  const data = rows.map((b) => [
    b.no, b.kind, b.date.slice(0, 10), b.customer, b.site, b.mobile ?? "", cylinders(b),
    ...(money ? [b.amount, b.gst, billTotal(b)] : []),
    b.photos, BILL_STATUS[b.status].label, b.createdBy,
  ]);
  return sheetResponse(`refilling-bills-${from || "all"}.xlsx`, "Bills", headers, data);
}
