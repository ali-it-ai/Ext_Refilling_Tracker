import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DeleteButton } from "@/components/crud";
import { PageHeader } from "@/components/page";
import { Box, ClientCard, InfoRow } from "@/components/refill-record/ui";
import { Badge } from "@/components/ui/badge";
import { LinkButton } from "@/components/ui/button";
import { istDate } from "@/lib/format";
import { STAGE, daysBetween, proofPhotos, fmtCap, notHanded, repairNeeded, requiredCylinders, shortPicked, stageOf, totalCylinders } from "@/lib/refill-record/data";
import { getRecord } from "@/lib/refill-record/queries";
import { RECORD_BASE } from "@/lib/refill-record/tabs";
import { cn } from "@/lib/utils";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const x = getRecord(id);
  return { title: x ? `Sr. No. ${x.srNo} · Refilling Record` : "Record" };
}

function Pills({ items, empty = "—" }: { items: string[]; empty?: string }) {
  if (items.length === 0) return <span className="text-muted-foreground">{empty}</span>;
  return (
    <span className="flex flex-wrap gap-1">
      {items.map((i) => (
        <span key={i} className="rounded-full bg-brand-soft px-2 py-0.5 text-xs font-medium text-brand-text">{i}</span>
      ))}
    </span>
  );
}


/** Full register entry, read-only. Edit opens the Register form. */
export default async function RecordDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const x = getRecord(id);
  if (!x) notFound();
  const st = stageOf(x);
  const rep = repairNeeded(x);
  const short = shortPicked(x);
  const turnaround = x.receiptDate && x.dispatchDate ? daysBetween(x.receiptDate, x.dispatchDate) : null;

  return (
    <>
      <PageHeader
        back={{ href: `${RECORD_BASE}/records`, label: "All Records" }}
        title={
          <span className="flex flex-wrap items-center gap-2">
            Sr. No. <span className="text-safety-red tabular-nums">{x.srNo}</span>
            <Badge tone={STAGE[st].tone}>{STAGE[st].label}</Badge>
          </span>
        }
        description={`${x.receivedFrom} · ${totalCylinders(x)} cylinders${turnaround !== null ? ` · ${turnaround} din me dispatch` : ""}`}
        actions={
          <>
            <LinkButton href={`${RECORD_BASE}/register/${x.id}`}>Edit in register</LinkButton>
            <DeleteButton what={`Sr. No. ${x.srNo}`} />
          </>
        }
      />
      <div className="flex flex-col gap-4">
        <Box n="1" title="Receipt & pickup" hint="Register entry + pickup person ki checklist">
          <ClientCard x={x} />
          <div className="grid gap-x-8 sm:grid-cols-2">
            <InfoRow label="Date of receipt (entry)" value={istDate(x.reqDate)} />
            <InfoRow label="Pickup by" value={x.broughtBy.by === "team" ? `${x.broughtBy.name} (our team)` : "Client office me dega"} />
            <InfoRow label="Pickup date" value={x.receiptDate ? istDate(x.receiptDate) : <span className="text-danger">Pending</span>} />
            <InfoRow label="Mile / lena tha" value={x.receiptDate ? `${requiredCylinders(x) - short} / ${requiredCylinders(x)}` : `— / ${requiredCylinders(x)}`} bad={short > 0} />
            {x.salesNote && <InfoRow label="Pickup note" value={x.salesNote} />}
            {x.pickupRemark && <InfoRow label="Pickup remark" value={x.pickupRemark} />}
            <InfoRow label="Pickup photo proof" value={x.receiptDate ? (proofPhotos(x, "pickup") ? `${proofPhotos(x, "pickup")} photo` : "Missing") : undefined} bad={!!x.receiptDate && proofPhotos(x, "pickup") === 0} />
          </div>
        </Box>

        <Box n="2" title="Refilling / service" hint="Service manager">
          <div className="grid gap-x-8 sm:grid-cols-2">
            <InfoRow label="Refilling date" value={x.refillingDate ? istDate(x.refillingDate) : x.receiptDate ? <span className="text-danger">Pending</span> : undefined} />
            <InfoRow label="Powder used" value={x.powderUsed ? `${x.powderUsed.qty} ${x.powderUsed.unit}` : undefined} />
            <InfoRow label="Technician" value={x.technician} />
            <InfoRow label="Final condition" value={!x.refillingDate ? undefined : rep > 0 ? `${rep} cylinder — Repair needed` : "All Ok"} bad={rep > 0} />
          </div>
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Brand</th>
                  <th className="num">Lena</th>
                  <th className="num">Mile</th>
                  <th>Condition</th>
                  <th>#</th>
                  <th>Accessories used</th>
                  <th>Work performed</th>
                  <th>Final</th>
                </tr>
              </thead>
              <tbody>
                {x.lines.flatMap((l) => {
                  const rows = Math.max(1, l.cylinders.length);
                  const head = (
                    <>
                      <td rowSpan={rows} className="align-top font-semibold whitespace-nowrap">{l.type} {fmtCap(l)}</td>
                      <td rowSpan={rows} className="align-top">{l.brand}</td>
                      <td rowSpan={rows} className="num align-top">{l.nos}</td>
                      <td rowSpan={rows} className={cn("num align-top", x.receiptDate && l.picked < l.nos && "gap")}>{x.receiptDate ? l.picked : "—"}</td>
                      <td rowSpan={rows} className={cn("align-top", l.condition !== "Ok" && "gap")}>{l.condition}</td>
                    </>
                  );
                  if (l.cylinders.length === 0)
                    return [
                      <tr key={l.type}>
                        {head}
                        <td colSpan={4} className="text-muted-foreground">Service abhi nahi hui</td>
                      </tr>,
                    ];
                  return l.cylinders.map((c, j) => (
                    <tr key={`${l.type}-${j}`}>
                      {j === 0 && head}
                      <td className="text-muted-foreground tabular-nums">{j + 1}</td>
                      <td><Pills items={x.refillingDate ? c.accessories : []} empty={x.refillingDate ? "None" : "—"} /></td>
                      <td><Pills items={x.refillingDate ? c.work : []} /></td>
                      <td className={cn("whitespace-nowrap", x.refillingDate && c.final === "Repair needed" && "gap")}>{x.refillingDate ? c.final : "—"}</td>
                    </tr>
                  ));
                })}
              </tbody>
            </table>
          </div>
        </Box>

        <Box n="3" title="Dispatch & handover" hint="Register + delivery person ki checklist">
          <div className="grid gap-x-8 sm:grid-cols-2">
            <InfoRow label="Dispatch date" value={x.dispatchDate ? istDate(x.dispatchDate) : undefined} />
            <InfoRow label="Client representative" value={x.clientRep} />
            <InfoRow label="Delivery person" value={x.deliveryBy} />
            <InfoRow label="Vehicle" value={x.vehicle} />
            <InfoRow label="Delivery checklist" value={x.deliveryCheckedAt ? `Done ${istDate(x.deliveryCheckedAt)}${notHanded(x) ? ` · ${notHanded(x)} nahi diye` : ""}` : x.dispatchDate ? "Pending" : undefined} bad={notHanded(x) > 0} />
            <InfoRow label="Delivery photo proof" value={x.deliveryCheckedAt ? (proofPhotos(x, "delivery") ? `${proofPhotos(x, "delivery")} photo` : "Missing") : undefined} bad={!!x.deliveryCheckedAt && proofPhotos(x, "delivery") === 0} />
            <InfoRow label="Condition during handover" value={x.handoverCondition ? `${x.handoverCondition}${x.handoverOther ? ` — ${x.handoverOther}` : ""}` : undefined} />
            <InfoRow label="Delivery status" value={<Badge tone={x.deliveryStatus === "Delivered" ? "green" : "yellow"}>{x.deliveryStatus}</Badge>} />
          </div>
        </Box>
      </div>
    </>
  );
}
