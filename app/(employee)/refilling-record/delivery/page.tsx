import type { Metadata } from "next";
import Link from "next/link";
import { RowActions } from "@/components/crud";
import { QueueShell } from "@/components/refill-record/queue-shell";
import { Badge } from "@/components/ui/badge";
import { istDate } from "@/lib/format";
import { STAGE, fmtCap, notHanded, repairNeeded, stageOf, totalCylinders } from "@/lib/refill-record/data";
import { queryQueue } from "@/lib/refill-record/queries";
import { RECORD_BASE } from "@/lib/refill-record/tabs";
import { flat } from "@/lib/url";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Delivery · Refilling Record" };
const BASE = `${RECORD_BASE}/delivery`;

export default async function DeliveryQueue({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const p = flat(await searchParams);
  const q = queryQueue("delivery", p);
  return (
    <QueueShell
      base={BASE}
      p={p}
      q={q}
      roles={["manager", "delivery"]}
      intro={<>Service manager <b className="text-foreground">dispatch</b> bharta hai → delivery person ko phone par checklist milti hai, wo tick karta hai → manager status <b className="text-foreground">Delivered</b> karta hai.</>}
    >
      <div className="hidden overflow-x-auto rounded-xl border bg-card shadow-card md:block">
        <table className="data-table">
          <thead>
            <tr>
              <th>Sr. No.</th>
              <th>Client / address</th>
              <th>Dene hain</th>
              <th>Dispatch</th>
              <th>Checklist</th>
              <th>Status</th>
              <th className="w-10 !px-0"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {q.rows.map((x) => {
              const miss = notHanded(x);
              return (
                <tr key={x.id}>
                  <td>
                    <Link href={`${BASE}/${x.id}`} className="font-bold text-brand-text tabular-nums hover:underline">{x.srNo}</Link>
                    <div className="text-xs whitespace-nowrap text-muted-foreground">{x.refillingDate && `Serviced ${istDate(x.refillingDate)}`}</div>
                  </td>
                  <td>
                    <div className="font-medium">{x.receivedFrom}</div>
                    <div className="text-xs text-muted-foreground">{x.address}</div>
                  </td>
                  <td>
                    {x.lines.map((l) => (
                      <div key={l.type} className="text-sm whitespace-nowrap">{l.type} {fmtCap(l)} × <b>{l.picked}</b></div>
                    ))}
                    {repairNeeded(x) > 0 && <div className="text-xs font-semibold text-danger">{repairNeeded(x)} repair needed</div>}
                  </td>
                  <td className={cn("min-w-32", !x.dispatchDate && "gap")}>
                    {x.dispatchDate ? (
                      <>
                        <div className="whitespace-nowrap">{istDate(x.dispatchDate)}</div>
                        <div className="text-xs text-muted-foreground">{x.deliveryBy} · to {x.clientRep}</div>
                      </>
                    ) : (
                      "pending"
                    )}
                  </td>
                  <td className={cn("whitespace-nowrap", miss > 0 && "gap")}>
                    {x.deliveryCheckedAt ? (miss > 0 ? `${miss} kam diye` : `✓ ${x.handoverCondition ?? ""}`) : <span className="text-muted-foreground">—</span>}
                  </td>
                  <td>
                    <Badge tone={STAGE[stageOf(x)].tone}>{STAGE[stageOf(x)].label}</Badge>
                  </td>
                  <td className="!px-0"><RowActions editHref={`${BASE}/${x.id}`} what={`Sr. No. ${x.srNo}`} /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <ul className="flex flex-col gap-2 md:hidden">
        {q.rows.map((x) => (
          <li key={x.id}>
            <Link href={`${BASE}/${x.id}`} className="block rounded-xl border bg-card p-4 shadow-card">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-brand-text">Sr. No. {x.srNo}</span>
                <Badge tone={STAGE[stageOf(x)].tone}>{STAGE[stageOf(x)].label}</Badge>
              </div>
              <p className="mt-1 font-medium">{x.receivedFrom}</p>
              <p className="text-sm text-muted-foreground">{x.address} · {totalCylinders(x)} NOS</p>
              {x.dispatchDate && <p className="mt-1 text-sm">Dispatch {istDate(x.dispatchDate)} · {x.deliveryBy}</p>}
            </Link>
          </li>
        ))}
      </ul>
    </QueueShell>
  );
}
