import type { Metadata } from "next";
import Link from "next/link";
import { RowActions } from "@/components/crud";
import { QueueShell } from "@/components/refill-record/queue-shell";
import { Badge } from "@/components/ui/badge";
import { istDate } from "@/lib/format";
import { STAGE, fmtCap, repairNeeded, stageOf, totalCylinders } from "@/lib/refill-record/data";
import { queryQueue } from "@/lib/refill-record/queries";
import { RECORD_BASE } from "@/lib/refill-record/tabs";
import { flat } from "@/lib/url";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Service · Refilling Record" };
const BASE = `${RECORD_BASE}/service`;

export default async function ServiceQueue({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const p = flat(await searchParams);
  const q = queryQueue("service", p);
  return (
    <QueueShell
      base={BASE}
      p={p}
      q={q}
      roles={["manager"]}
      intro={<>Pickup ke baad cylinders yahan aate hain. Service manager <b className="text-foreground">accessories, powder, technician, work aur final condition</b> bharta hai — sab kuch edit kar sakta hai.</>}
    >
      <div className="hidden overflow-x-auto rounded-xl border bg-card shadow-card md:block">
        <table className="data-table">
          <thead>
            <tr>
              <th>Sr. No.</th>
              <th>Client</th>
              <th>Cylinders (mile)</th>
              <th>Refilling</th>
              <th>Final</th>
              <th>Stage</th>
              <th className="w-10 !px-0"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {q.rows.map((x) => {
              const rep = repairNeeded(x);
              return (
                <tr key={x.id}>
                  <td>
                    <Link href={`${BASE}/${x.id}`} className="font-bold text-brand-text tabular-nums hover:underline">{x.srNo}</Link>
                    <div className="text-xs whitespace-nowrap text-muted-foreground">{x.receiptDate && `Picked ${istDate(x.receiptDate)}`}</div>
                  </td>
                  <td>
                    <div className="font-medium">{x.receivedFrom}</div>
                    <div className="text-xs text-muted-foreground">{totalCylinders(x)} NOS</div>
                  </td>
                  <td>
                    {x.lines.map((l) => (
                      <div key={l.type} className="text-sm">
                        <span className="whitespace-nowrap">{l.type} {fmtCap(l)} × <b>{l.picked}</b></span>
                        {l.condition !== "Ok" && <span className="ml-1.5 inline-block rounded bg-danger-bg px-1 text-xs font-semibold text-danger">{l.condition}</span>}
                      </div>
                    ))}
                  </td>
                  <td className={cn("min-w-32", !x.refillingDate && "gap")}>
                    {x.refillingDate ? (
                      <>
                        <div className="whitespace-nowrap">{istDate(x.refillingDate)}</div>
                        <div className="text-xs text-muted-foreground">{x.technician}{x.powderUsed && ` · ${x.powderUsed.qty} ${x.powderUsed.unit}`}</div>
                      </>
                    ) : (
                      "pending"
                    )}
                  </td>
                  <td className={cn("whitespace-nowrap", rep > 0 && "gap")}>{!x.refillingDate ? "—" : rep > 0 ? `${rep} repair` : "Ok"}</td>
                  <td><Badge tone={STAGE[stageOf(x)].tone}>{STAGE[stageOf(x)].label}</Badge></td>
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
              <p className="text-sm">{x.lines.map((l) => `${l.type} ${fmtCap(l)} × ${l.picked}`).join(" · ")}</p>
              {repairNeeded(x) > 0 && <p className="mt-1 text-xs font-semibold text-danger">{repairNeeded(x)} repair needed</p>}
            </Link>
          </li>
        ))}
      </ul>
    </QueueShell>
  );
}
