import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/page";
import { ServiceForm } from "@/components/refill-record/service-form";
import { Box, InfoRow, StageSteps } from "@/components/refill-record/ui";
import { Badge } from "@/components/ui/badge";
import { LinkButton } from "@/components/ui/button";
import { istDate, todayIST } from "@/lib/format";
import { STAGE, shortPicked, stageOf, totalCylinders } from "@/lib/refill-record/data";
import { getRecord } from "@/lib/refill-record/queries";
import { RECORD_BASE } from "@/lib/refill-record/tabs";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const x = getRecord(id);
  return { title: x ? `Service · Sr. No. ${x.srNo}` : "Service" };
}

export default async function ServicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const x = getRecord(id);
  if (!x) notFound();
  const st = stageOf(x);
  return (
    <>
      <PageHeader
        back={{ href: `${RECORD_BASE}/service`, label: "Service" }}
        title={
          <span className="flex flex-wrap items-center gap-2">
            Service · Sr. No. <span className="text-safety-red tabular-nums">{x.srNo}</span>
            <Badge tone={STAGE[st].tone}>{STAGE[st].label}</Badge>
          </span>
        }
        description={`${x.receivedFrom} · ${totalCylinders(x)} cylinders${x.receiptDate ? ` · picked ${istDate(x.receiptDate)}` : ""}`}
      />
      <div className="flex flex-col gap-4">
        <StageSteps x={x} current="service" />
        {!x.receiptDate ? (
          <Box title="Service" role="manager">
            <p className="rounded-md bg-muted px-3 py-6 text-center text-sm text-muted-foreground">Pickup abhi nahi hua — pickup checklist complete hone ke baad service bhar sakenge.</p>
            <LinkButton href={`${RECORD_BASE}/pickup/${x.id}`} variant="outline" size="sm" className="self-center">Pickup kholein</LinkButton>
          </Box>
        ) : (
          <>
            <Box title="Pickup se" hint="Read-only — pickup report">
              <div className="grid gap-x-8 sm:grid-cols-2">
                <InfoRow label="Client" value={x.receivedFrom} />
                <InfoRow label="Picked" value={`${istDate(x.receiptDate)} · ${x.broughtBy.name ?? "office me mila"}`} />
                <InfoRow label="Kam mile" value={shortPicked(x) || "—"} bad={shortPicked(x) > 0} />
                <InfoRow label="Pickup remark" value={x.pickupRemark} />
              </div>
            </Box>
            <ServiceForm x={x} today={todayIST()} />
          </>
        )}
      </div>
    </>
  );
}
