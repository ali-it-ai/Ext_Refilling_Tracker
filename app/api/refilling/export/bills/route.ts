import { getUser } from "@/lib/session";
import { sheetResponse } from "@/lib/excel";
import { BILLS, BILL_STATUS, EXT_TYPES, billTotal, cylinders } from "@/lib/refilling/data";

export async function GET(req: Request) {
  const user = await getUser();
  if (!user || user.refillRole === "none") return new Response("No access", { status: 403 });
  const sp = new URL(req.url).searchParams;
  const from = sp.get("from") ?? "";
  const to = sp.get("to") ?? "9999";
  const rows = BILLS.filter((b) => b.date.slice(0, 10) >= from && b.date.slice(0, 10) <= to);
  const money = user.seeRates; // money columns hidden without the right
  const yes = (v: boolean) => (v ? "Yes" : "No");
  const headers = [
    "S. No.", "Date", "Client Name", "Site Name", "Site Address", "Contact Person", "Contact Number",
    "Pickup Date", "Pickup Time", "Pickup Type", "Pickup By", "Condition at Pickup", "Client Signed (Pickup)",
    "Delivery Date", "Delivery Time", "Delivery Type", "Delivered By", "Condition at Delivery", "Client Signed (Delivery)",
    "Reason for Pickup", "Cylinder Condition",
    ...EXT_TYPES.flatMap((t) => [`${t} Size`, `${t} Qty`]),
    "Total Cylinders", "Client Signed", "Remarks",
    ...(money ? ["Amount", "GST", "Total"] : []),
    "Photos", "Status",
  ];
  const data = rows.map((b) => {
    const d = b.delivery;
    return [
      b.sNo, b.date.slice(0, 10), b.clientName, b.siteName, b.siteAddress, b.contactPerson, b.contactNumber ?? "",
      b.pickup.date.slice(0, 10), b.pickup.time, b.pickup.type, b.pickup.technician, b.pickup.condition, yes(b.pickup.clientSigned),
      d?.date.slice(0, 10) ?? "", d?.time ?? "", d?.type ?? "", d?.technician ?? "", d?.condition ?? "", d ? yes(d.clientSigned) : "",
      b.reason, b.cylCondition,
      ...EXT_TYPES.flatMap((t) => {
        const l = b.lines.find((x) => x.type === t);
        return [l?.size ?? "", l?.qty ?? ""];
      }),
      cylinders(b), yes(b.clientSigned), b.remarks,
      ...(money ? [b.amount, b.gst, billTotal(b)] : []),
      b.photos, BILL_STATUS[b.status].label,
    ];
  });
  return sheetResponse(`refilling-bills-${from || "all"}.xlsx`, "Bills", headers, data);
}
