import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DeleteButton } from "@/components/crud";
import { PageHeader } from "@/components/page";
import { Box, ClientCard, InfoRow, StageSteps } from "@/components/refill-record/ui";
import { Badge } from "@/components/ui/badge";
import { LinkButton } from "@/components/ui/button";
import { istDate } from "@/lib/format";
import { STAGE, daysBetween, fmtCap, notHanded, repairNeeded, requiredCylinders, shortPicked, stageOf, totalCylinders } from "@/lib/refill-record/data";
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

const open = (to: string, id: string, label: string) => <LinkButton href={`${RECORD_BASE}/${to}/${id}`} variant="outline" size="sm">{label} →</LinkButton>;

/** Full register entry — all three parts, read-only. Each part opens its own screen to edit. */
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
        description={`${x.receivedFrom} · ${totalCylinders(x)} cylinders · requirement by ${x.salesBy}${turnaround !== null ? ` · ${turnaround} din me dispatch` : ""}`}
        actions={<DeleteButton what={`Sr. No. ${x.srNo}`} />}
      />
      <div className="flex flex-col gap-4">
        <StageSteps x={x} />

        <Box n="1" title="Pickup" hint="Sales requirement + pickup checklist" action={open("pickup", x.id, "Pickup kholein")}>
          <ClientCard x={x} />
          <div className="grid gap-x-8 sm:grid-cols-2">
            <InfoRow label="Requirement date" value={`${istDate(x.reqDate)} · ${x.salesBy}`} />
            <InfoRow label="Pickup by" value={x.broughtBy.by === "team" ? `${x.broughtBy.name} (our team)` : "Client office me dega"} />
            <InfoRow label="Pickup date" value={x.receiptDate ? istDate(x.receiptDate) : <span className="text-danger">Pending</span>} />
            <InfoRow label="Mile / lena tha" value={x.receiptDate ? `${requiredCylinders(x) - short} / ${requiredCylinders(x)}` : `— / ${requiredCylinders(x)}`} bad={short > 0} />
            {x.salesNote && <InfoRow label="Sales note" value={x.salesNote} />}
            {x.pickupRemark && <InfoRow label="Pickup remark" value={x.pickupRemark} />}
          </div>
        </Box>

        <Box n="2" title="Service" hint="Service manager" action={x.receiptDate ? open("service", x.id, "Service kholein") : undefined}>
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

        <Box n="3" title="Delivery" hint="Dispatch (service manager) + checklist (delivery person) + status" action={x.refillingDate ? open("delivery", x.id, "Delivery kholein") : undefined}>
          <div className="grid gap-x-8 sm:grid-cols-2">
            <InfoRow label="Dispatch date" value={x.dispatchDate ? istDate(x.dispatchDate) : undefined} />
            <InfoRow label="Client representative" value={x.clientRep} />
            <InfoRow label="Delivery person" value={x.deliveryBy} />
            <InfoRow label="Vehicle" value={x.vehicle} />
            <InfoRow label="Delivery checklist" value={x.deliveryCheckedAt ? `Done ${istDate(x.deliveryCheckedAt)}${notHanded(x) ? ` · ${notHanded(x)} nahi diye` : ""}` : x.dispatchDate ? "Pending" : undefined} bad={notHanded(x) > 0} />
            <InfoRow label="Condition during handover" value={x.handoverCondition ? `${x.handoverCondition}${x.handoverOther ? ` — ${x.handoverOther}` : ""}` : undefined} />
            <InfoRow label="Delivery status" value={<Badge tone={x.deliveryStatus === "Delivered" ? "green" : "yellow"}>{x.deliveryStatus}</Badge>} />
          </div>
        </Box>
      </div>
    </>
  );
}
