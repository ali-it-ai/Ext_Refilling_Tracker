import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Pencil } from "lucide-react";
import { DeleteButton } from "@/components/crud";
import { PageHeader } from "@/components/page";
import { LinkButton } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { istDate } from "@/lib/format";
import { STAGE, daysBetween, fmtCap, repairNeeded, stageOf, totalCylinders } from "@/lib/refill-record/data";
import { getRecord } from "@/lib/refill-record/queries";
import { RECORD_BASE } from "@/lib/refill-record/tabs";
import { cn } from "@/lib/utils";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const x = getRecord(id);
  return { title: x ? `Sr. No. ${x.srNo} · Refilling Record` : "Record" };
}

function Row({ label, value, bad }: { label: string; value?: React.ReactNode; bad?: boolean }) {
  return (
    <div className="flex justify-between gap-3 border-b border-dashed py-2 text-sm last:border-0">
      <span className="text-muted-foreground">{label}</span>
      <span className={cn("text-right font-medium", bad && "text-danger")}>{value || <span className="text-muted-foreground">—</span>}</span>
    </div>
  );
}

function Box({ n, title, children, className }: { n: string; title: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-xl border bg-card p-4 shadow-card sm:p-5", className)}>
      <h2 className="mb-2 flex items-center gap-2 text-sm font-bold uppercase tracking-wide">
        <span className="flex size-6 items-center justify-center rounded-full bg-brand text-xs text-white">{n}</span>
        {title}
      </h2>
      {children}
    </section>
  );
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

export default async function RecordDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const x = getRecord(id);
  if (!x) notFound();
  const st = stageOf(x);
  const rep = repairNeeded(x);
  const turnaround = x.dispatchDate ? daysBetween(x.receiptDate, x.dispatchDate) : null;

  return (
    <>
      <PageHeader
        back={{ href: `${RECORD_BASE}/records`, label: "All Records" }}
        title={
          <span className="flex flex-wrap items-center gap-2">
            Sr. No. <span className="text-safety-red tabular-nums">{x.srNo}</span>
            <Badge tone={x.deliveryStatus === "Delivered" ? "green" : "yellow"}>{x.deliveryStatus}</Badge>
            {st !== "delivered" && <Badge tone={STAGE[st].tone}>{STAGE[st].label}</Badge>}
          </span>
        }
        description={`${x.receivedFrom} · ${totalCylinders(x)} cylinders · entry by ${x.createdBy}${turnaround !== null ? ` · ${turnaround} din me dispatch` : ""}`}
        actions={
          <div className="flex gap-2">
            <LinkButton href={`${RECORD_BASE}/records/${x.id}/edit`} size="sm"><Pencil /> Edit</LinkButton>
            <DeleteButton what={`Sr. No. ${x.srNo}`} />
          </div>
        }
      />
      <div className="flex flex-col gap-4">
        <div className="grid gap-4 lg:grid-cols-2">
          <Box n="1" title="Receipt">
            <Row label="Date of receipt" value={istDate(x.receiptDate)} />
            <Row label="Received From" value={x.receivedFrom} />
            <Row label="Contact Person" value={x.contactPerson} />
            <Row label="Cylinder brought by" value={x.broughtBy.by === "team" ? `${x.broughtBy.name} (our team)` : "By client"} />
          </Box>
          <Box n="3" title="Refilling / service">
            <Row label="Refilling Date" value={x.refillingDate ? istDate(x.refillingDate) : <span className="text-danger">Pending</span>} />
            <Row label="Total quantity of powder used" value={x.powderUsed ? `${x.powderUsed.qty} ${x.powderUsed.unit}` : undefined} />
            <Row label="Name of technician" value={x.technician} />
            <Row label="Final condition" value={!x.refillingDate ? undefined : rep > 0 ? `${rep} cylinder — Repair needed` : "All Ok"} bad={rep > 0} />
          </Box>
        </div>

        <Box n="2" title="Cylinders received & service done (per cylinder)">
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Capacity</th>
                  <th className="num">No. (NOS)</th>
                  <th>Condition (received)</th>
                  <th>#</th>
                  <th>Accessories used</th>
                  <th>Work performed</th>
                  <th>Final condition</th>
                </tr>
              </thead>
              <tbody>
                {x.lines.flatMap((l) =>
                  l.cylinders.map((c, j) => (
                    <tr key={`${l.type}-${j}`} className={j > 0 ? "[&>td]:border-t-0" : ""}>
                      {j === 0 && (
                        <>
                          <td rowSpan={l.nos} className="align-top font-semibold">{l.type}</td>
                          <td rowSpan={l.nos} className="align-top">{fmtCap(l)}</td>
                          <td rowSpan={l.nos} className="num align-top">{l.nos}</td>
                          <td rowSpan={l.nos} className={cn("align-top", l.condition !== "Ok" && "gap")}>{l.condition}</td>
                        </>
                      )}
                      <td className="text-muted-foreground tabular-nums">{j + 1}</td>
                      <td><Pills items={x.refillingDate ? c.accessories : []} empty={x.refillingDate ? "None" : "—"} /></td>
                      <td><Pills items={x.refillingDate ? c.work : []} /></td>
                      <td className={cn(x.refillingDate && c.final === "Repair needed" && "gap")}>{x.refillingDate ? c.final : "—"}</td>
                    </tr>
                  )),
                )}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan={2} className="text-right font-bold">Total</td>
                  <td className="num font-bold">{totalCylinders(x)}</td>
                  <td colSpan={5} />
                </tr>
              </tfoot>
            </table>
          </div>
        </Box>

        <Box n="4" title="Dispatch & handover">
          <div className="grid gap-x-8 sm:grid-cols-2">
            <Row label="Dispatch Date" value={x.dispatchDate ? istDate(x.dispatchDate) : undefined} />
            <Row label="Client Representative" value={x.clientRep} />
            <Row label="Condition during handover" value={x.handoverCondition ? `${x.handoverCondition}${x.handoverOther ? ` — ${x.handoverOther}` : ""}` : undefined} bad={x.handoverCondition === "Other"} />
            <Row label="Delivery status" value={<Badge tone={x.deliveryStatus === "Delivered" ? "green" : "yellow"}>{x.deliveryStatus}</Badge>} />
          </div>
        </Box>
      </div>
    </>
  );
}
