import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/page";
import { DispatchForm, StatusForm } from "@/components/refill-record/delivery-forms";
import { TickChecklist } from "@/components/refill-record/tick-checklist";
import { Box, ClientCard, InfoRow, StageSteps } from "@/components/refill-record/ui";
import { Badge } from "@/components/ui/badge";
import { LinkButton } from "@/components/ui/button";
import { istDate, todayIST } from "@/lib/format";
import { STAGE, fmtCap, notHanded, repairNeeded, stageOf } from "@/lib/refill-record/data";
import { getRecord } from "@/lib/refill-record/queries";
import { RECORD_BASE } from "@/lib/refill-record/tabs";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const x = getRecord(id);
  return { title: x ? `Delivery · Sr. No. ${x.srNo}` : "Delivery" };
}

function Waiting({ text }: { text: string }) {
  return <p className="rounded-md bg-muted px-3 py-6 text-center text-sm text-muted-foreground">{text}</p>;
}

export default async function DeliveryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const x = getRecord(id);
  if (!x) notFound();
  const st = stageOf(x);
  const rep = repairNeeded(x);

  return (
    <>
      <PageHeader
        back={{ href: `${RECORD_BASE}/delivery`, label: "Delivery" }}
        title={
          <span className="flex flex-wrap items-center gap-2">
            Delivery · Sr. No. <span className="text-safety-red tabular-nums">{x.srNo}</span>
            <Badge tone={STAGE[st].tone}>{STAGE[st].label}</Badge>
          </span>
        }
        description={x.receivedFrom}
      />
      <div className="flex flex-col gap-4">
        <StageSteps x={x} current="delivery" />

        <Box n="1" title="Dispatch & handover entry" role="manager" hint="Service manager bharta hai — save hote hi delivery person ke phone par dikhega.">
          {!x.refillingDate ? (
            <>
              <Waiting text="Service abhi nahi hui — service ke baad dispatch kar sakenge." />
              <LinkButton href={`${RECORD_BASE}/service/${x.id}`} variant="outline" size="sm" className="self-center">Service kholein</LinkButton>
            </>
          ) : (
            <>
              <div className="rounded-lg border bg-muted/40 px-3 py-2 text-sm">
                <span className="font-semibold">Dene hain: </span>
                {x.lines.map((l) => `${l.type} ${fmtCap(l)} (${l.brand}) × ${l.picked}`).join(" · ")}
                {rep > 0 && <span className="ml-1 font-semibold text-danger">· {rep} repair needed</span>}
              </div>
              <DispatchForm x={x} today={todayIST()} />
            </>
          )}
        </Box>

        <Box n="2" title="Delivery checklist" role="delivery" hint="Delivery person ke phone par. Sab details read-only — sirf tick aur condition.">
          {!x.dispatchDate ? (
            <Waiting text="Dispatch hone ke baad ye checklist delivery person ko milegi." />
          ) : (
            <>
              <ClientCard x={x} />
              <div className="grid gap-x-8 sm:grid-cols-2">
                <InfoRow label="Dispatch date" value={istDate(x.dispatchDate)} />
                <InfoRow label="Handover kisko" value={x.clientRep} />
                <InfoRow label="Delivery by" value={x.deliveryBy} />
                <InfoRow label="Vehicle" value={x.vehicle} />
              </div>
              <TickChecklist
                mode="delivery"
                lines={x.lines}
                done={!!x.deliveryCheckedAt}
                doneLabel={x.deliveryCheckedAt ? `Checklist complete — ${istDate(x.deliveryCheckedAt)} · ${x.deliveryBy ?? ""}` : undefined}
                extraChecks={["Client representative ko handover kiya", "Client ka sign / OTP liya"]}
                handover={{ condition: x.handoverCondition, other: x.handoverOther }}
              />
            </>
          )}
        </Box>

        <Box n="3" title="Delivery status" role="manager" hint="Checklist complete hone ke baad service manager Delivered karta hai. Nahi hua toh Pending hi rehta hai.">
          {!x.dispatchDate ? (
            <Waiting text="Dispatch ke baad." />
          ) : (
            <>
              {x.deliveryCheckedAt ? (
                <p className="text-sm">
                  Delivery checklist done · condition <b>{x.handoverCondition ?? "—"}</b>
                  {notHanded(x) > 0 && <span className="ml-1 font-semibold text-danger">· {notHanded(x)} cylinder nahi diye</span>}
                </p>
              ) : (
                <p className="text-sm font-semibold text-warning">Delivery checklist abhi pending hai.</p>
              )}
              <StatusForm x={x} />
            </>
          )}
        </Box>
      </div>
    </>
  );
}
