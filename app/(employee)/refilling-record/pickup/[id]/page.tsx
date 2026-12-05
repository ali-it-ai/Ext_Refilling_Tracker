import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Pencil } from "lucide-react";
import { DeleteButton } from "@/components/crud";
import { PageHeader } from "@/components/page";
import { TickChecklist } from "@/components/refill-record/tick-checklist";
import { Box, ClientCard, InfoRow, StageSteps } from "@/components/refill-record/ui";
import { Badge } from "@/components/ui/badge";
import { LinkButton } from "@/components/ui/button";
import { istDate } from "@/lib/format";
import { STAGE, fmtCap, requiredCylinders, shortPicked, stageOf } from "@/lib/refill-record/data";
import { getRecord } from "@/lib/refill-record/queries";
import { RECORD_BASE } from "@/lib/refill-record/tabs";
import { cn } from "@/lib/utils";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const x = getRecord(id);
  return { title: x ? `Pickup · Sr. No. ${x.srNo}` : "Pickup" };
}

export default async function PickupPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const x = getRecord(id);
  if (!x) notFound();
  const st = stageOf(x);
  const short = shortPicked(x);

  return (
    <>
      <PageHeader
        back={{ href: `${RECORD_BASE}/pickup`, label: "Pickup" }}
        title={
          <span className="flex flex-wrap items-center gap-2">
            Pickup · Sr. No. <span className="text-safety-red tabular-nums">{x.srNo}</span>
            <Badge tone={STAGE[st].tone}>{STAGE[st].label}</Badge>
          </span>
        }
        description={`${x.receivedFrom} · requirement ${istDate(x.reqDate)} by ${x.salesBy}`}
        actions={
          !x.receiptDate && (
            <div className="flex gap-2">
              <LinkButton href={`${RECORD_BASE}/pickup/${x.id}/edit`} size="sm"><Pencil /> Edit requirement</LinkButton>
              <DeleteButton what={`Sr. No. ${x.srNo}`} />
            </div>
          )
        }
      />
      <div className="flex flex-col gap-4">
        <StageSteps x={x} current="pickup" />

        <Box n="1" title="Requirement" role="sales" hint="Sales ne bheji — pickup person ise badal nahi sakta.">
          <ClientCard x={x} />
          <div className="grid gap-x-8 sm:grid-cols-2">
            <InfoRow label="Pickup by" value={x.broughtBy.by === "team" ? x.broughtBy.name : "Client office me dega"} />
            <InfoRow label="Note" value={x.salesNote} />
          </div>
        </Box>

        <Box
          n="2"
          title="Pickup checklist"
          role="pickup"
          hint="Har cylinder milne par uska number tick karein. Type, brand, NOS, condition badal nahi sakte."
        >
          <TickChecklist
            mode="pickup"
            lines={x.lines}
            done={!!x.receiptDate}
            doneLabel={x.receiptDate ? `Pickup ho gaya — ${istDate(x.receiptDate)} · ${x.broughtBy.name ?? "office me mila"}` : undefined}
            extraChecks={["Cylinders ki photo li", "Client ko pickup slip / receipt di"]}
          />
          {x.pickupRemark && <InfoRow label="Remark" value={x.pickupRemark} />}
        </Box>

        <Box n="3" title="Pickup report" role="sales" hint="Kya lena tha, kya mila — pickup person ke tick se apne aap banta hai.">
          {!x.receiptDate ? (
            <p className="rounded-md bg-muted px-3 py-6 text-center text-sm text-muted-foreground">Pickup abhi nahi hua.</p>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Type</th>
                      <th>Brand</th>
                      <th className="num">Lena tha</th>
                      <th className="num">Mila</th>
                      <th className="num">Kam</th>
                    </tr>
                  </thead>
                  <tbody>
                    {x.lines.map((l) => (
                      <tr key={l.type}>
                        <td className="font-semibold">{l.type} {fmtCap(l)}</td>
                        <td>{l.brand}</td>
                        <td className="num">{l.nos}</td>
                        <td className="num">{l.picked}</td>
                        <td className={cn("num", l.nos > l.picked && "gap")}>{l.nos - l.picked || "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr>
                      <td colSpan={2} className="text-right font-bold">Total</td>
                      <td className="num font-bold">{requiredCylinders(x)}</td>
                      <td className="num font-bold">{requiredCylinders(x) - short}</td>
                      <td className={cn("num font-bold", short > 0 && "gap")}>{short || "—"}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
              <div className="flex justify-end">
                <LinkButton href={`${RECORD_BASE}/service/${x.id}`} size="sm">Service me kholein →</LinkButton>
              </div>
            </>
          )}
        </Box>
      </div>
    </>
  );
}
