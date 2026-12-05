import type { Metadata } from "next";
import Link from "next/link";
import { RowActions } from "@/components/crud";
import { QueueShell } from "@/components/refill-record/queue-shell";
import { Badge } from "@/components/ui/badge";
import { istDate } from "@/lib/format";
import { STAGE, fmtCap, requiredCylinders, shortPicked, stageOf } from "@/lib/refill-record/data";
import { queryQueue } from "@/lib/refill-record/queries";
import { RECORD_BASE } from "@/lib/refill-record/tabs";
import { flat } from "@/lib/url";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Pickup · Refilling Record" };
const BASE = `${RECORD_BASE}/pickup`;

export default async function PickupQueue({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const p = flat(await searchParams);
  const q = queryQueue("pickup", p);
  return (
    <QueueShell
      base={BASE}
      p={p}
      q={q}
      roles={["sales", "pickup"]}
      intro={<>Sales requirement banata hai → pickup person ko phone par <b className="text-foreground">checklist</b> milti hai → wo sirf tick karta hai → Sales ko dikhta hai kya mila, kya nahi.</>}
    >
      <div className="hidden overflow-x-auto rounded-xl border bg-card shadow-card md:block">
        <table className="data-table">
          <thead>
            <tr>
              <th>Sr. No.</th>
              <th>Client / address</th>
              <th>Lene hain (Sales)</th>
              <th>Pickup by</th>
              <th>Mile</th>
              <th>Stage</th>
              <th className="w-10 !px-0"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {q.rows.map((x) => {
              const short = shortPicked(x);
              const picked = x.lines.reduce((s, l) => s + l.picked, 0);
              return (
                <tr key={x.id}>
                  <td>
                    <Link href={`${BASE}/${x.id}`} className="font-bold text-brand-text tabular-nums hover:underline">{x.srNo}</Link>
                    <div className="text-xs whitespace-nowrap text-muted-foreground">{istDate(x.reqDate)}</div>
                  </td>
                  <td>
                    <div className="font-medium">{x.receivedFrom}</div>
                    <div className="text-xs text-muted-foreground">{x.address} · {x.phone}</div>
                  </td>
                  <td>
                    {x.lines.map((l) => (
                      <div key={l.type} className="text-sm whitespace-nowrap">
                        {l.type} {fmtCap(l)} <span className="text-muted-foreground">· {l.brand}</span> × <b>{l.nos}</b>
                      </div>
                    ))}
                  </td>
                  <td className="whitespace-nowrap">{x.broughtBy.by === "team" ? x.broughtBy.name : <span className="text-muted-foreground">Client dega</span>}</td>
                  <td className={cn("whitespace-nowrap tabular-nums", short > 0 && "gap")}>
                    {x.receiptDate ? (
                      <>
                        <b>{picked}</b> / {requiredCylinders(x)}
                        <div className="text-xs">{short > 0 ? `${short} kam` : istDate(x.receiptDate)}</div>
                      </>
                    ) : (
                      <span className="text-muted-foreground">— / {requiredCylinders(x)}</span>
                    )}
                  </td>
                  <td><Badge tone={STAGE[stageOf(x)].tone}>{STAGE[stageOf(x)].label}</Badge></td>
                  <td className="!px-0">
                    <RowActions editHref={x.receiptDate ? `${BASE}/${x.id}` : `${BASE}/${x.id}/edit`} what={`Sr. No. ${x.srNo}`} />
                  </td>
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
              <p className="text-sm text-muted-foreground">{x.address}</p>
              <p className="mt-1 text-sm">{x.lines.map((l) => `${l.type} ${fmtCap(l)} × ${l.nos}`).join(" · ")}</p>
              {shortPicked(x) > 0 && <p className="mt-1 text-xs font-semibold text-danger">{shortPicked(x)} cylinder kam mile</p>}
            </Link>
          </li>
        ))}
      </ul>
    </QueueShell>
  );
}
