import type { Metadata } from "next";
import Link from "next/link";
import { SlidersHorizontal } from "lucide-react";
import { RowActions } from "@/components/crud";
import { ActiveFilters, Chip, Pager, SearchForm } from "@/components/filters";
import { EmptyState } from "@/components/page";
import { Badge } from "@/components/ui/badge";
import { Select } from "@/components/ui/input";
import { istDate, num } from "@/lib/format";
import { EXT_TYPES, RECEIVED_CONDITIONS, STAGE, TECHS, fmtCap, repairNeeded, stageOf, totalCylinders } from "@/lib/refill-record/data";
import { queryRecords } from "@/lib/refill-record/queries";
import { RECORD_BASE } from "@/lib/refill-record/tabs";
import { requireUser } from "@/lib/session";
import { flat, hrefWith, type Params } from "@/lib/url";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "All Records · Refilling Record" };

const BASE = `${RECORD_BASE}/records`;

function FilterPanel({ p }: { p: Params }) {
  const keep = ["q", "status", "mine", "repair", "refill"];
  return (
    <details className="group rounded-xl border bg-card shadow-card md:open:pb-0" open={Boolean(p.type || p.received || p.tech || p.brought || p.from || p.to)}>
      <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-3 text-sm font-semibold">
        <SlidersHorizontal className="size-4 text-brand-text" /> Filters
        <span className="text-xs font-normal text-muted-foreground">type, condition, technician, brought by, date</span>
      </summary>
      <form action={BASE} className="grid gap-3 border-t px-4 py-4 sm:grid-cols-3 lg:grid-cols-7 lg:items-end">
        {keep.map((k) => (p[k] ? <input key={k} type="hidden" name={k} value={p[k]} /> : null))}
        <label className="flex flex-col gap-1 text-sm font-semibold">
          Type
          <Select name="type" defaultValue={p.type ?? ""}>
            <option value="">Any</option>
            {EXT_TYPES.map((t) => <option key={t}>{t}</option>)}
          </Select>
        </label>
        <label className="flex flex-col gap-1 text-sm font-semibold">
          Condition (received)
          <Select name="received" defaultValue={p.received ?? ""}>
            <option value="">Any</option>
            {RECEIVED_CONDITIONS.map((c) => <option key={c}>{c}</option>)}
          </Select>
        </label>
        <label className="flex flex-col gap-1 text-sm font-semibold">
          Technician
          <Select name="tech" defaultValue={p.tech ?? ""}>
            <option value="">Any</option>
            {TECHS.map((t) => <option key={t}>{t}</option>)}
          </Select>
        </label>
        <label className="flex flex-col gap-1 text-sm font-semibold">
          Brought by
          <Select name="brought" defaultValue={p.brought ?? ""}>
            <option value="">Any</option>
            <option value="team">Our team</option>
            <option value="client">By client</option>
          </Select>
        </label>
        <label className="flex flex-col gap-1 text-sm font-semibold">
          Receipt from
          <input type="date" name="from" defaultValue={p.from} className="h-11 rounded-md border border-input bg-card px-3 text-sm md:h-10" />
        </label>
        <label className="flex flex-col gap-1 text-sm font-semibold">
          Receipt to
          <input type="date" name="to" defaultValue={p.to} className="h-11 rounded-md border border-input bg-card px-3 text-sm md:h-10" />
        </label>
        <button className="h-11 rounded-md bg-brand px-4 text-sm font-semibold text-white md:h-10">Apply</button>
      </form>
    </details>
  );
}

export default async function AllRecordsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [raw, user] = await Promise.all([searchParams, requireUser()]);
  const p = flat(raw);
  const r = queryRecords(p, user.name);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <SearchForm base={BASE} params={p} placeholder="Sr. No., client, contact, technician, type…" />
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
          <Chip href={hrefWith(BASE, p, { status: undefined })} active={!p.status} label="All" count={r.statusCounts.all} />
          <Chip href={hrefWith(BASE, p, { status: "Pending" })} active={p.status === "Pending"} label="Pending" count={r.statusCounts.Pending} />
          <Chip href={hrefWith(BASE, p, { status: "Delivered" })} active={p.status === "Delivered"} label="Delivered" count={r.statusCounts.Delivered} />
          <span className="mx-1 w-px shrink-0 bg-border" />
          <Chip href={hrefWith(BASE, p, { mine: p.mine ? undefined : "1" })} active={p.mine === "1"} label="Mere" />
        </div>
      </div>

      <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
        <Chip href={hrefWith(BASE, p, { type: undefined })} active={!p.type} label="Sab types" />
        {EXT_TYPES.map((t) => (
          <Chip key={t} href={hrefWith(BASE, p, { type: p.type === t ? undefined : t })} active={p.type === t} label={t} />
        ))}
        <span className="mx-1 w-px shrink-0 bg-border" />
        <Chip href={hrefWith(BASE, p, { repair: p.repair ? undefined : "1" })} active={p.repair === "1"} label="Repair needed" count={r.repairCount} tone="danger" />
        <Chip href={hrefWith(BASE, p, { refill: p.refill ? undefined : "pending" })} active={p.refill === "pending"} label="Refilling pending" count={r.refillPending} tone="danger" />
      </div>

      <FilterPanel p={p} />

      <ActiveFilters
        base={BASE}
        params={p}
        labels={{
          q: (v) => `“${v}”`,
          status: (v) => v,
          mine: () => "Mere",
          type: (v) => `Type: ${v}`,
          received: (v) => `Received: ${v}`,
          tech: (v) => `Technician: ${v}`,
          brought: (v) => (v === "team" ? "Brought by our team" : "Brought by client"),
          repair: () => "Repair needed",
          refill: () => "Refilling pending",
          from: (v) => `From ${istDate(v)}`,
          to: (v) => `To ${istDate(v)}`,
        }}
      />

      <p className="text-sm text-muted-foreground">
        <b className="text-foreground">{num(r.total)}</b> records · <b className="text-foreground">{num(r.cylinders)}</b> cylinders (NOS)
      </p>

      {r.rows.length === 0 ? (
        <EmptyState title="Koi record nahi mila">Filter badal kar dekhiye, ya “Sab filter hatayein” dabaiye.</EmptyState>
      ) : (
        <>
          <div className="hidden overflow-x-auto rounded-xl border bg-card shadow-card md:block">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Sr. No.</th>
                  <th>Received from / brought by</th>
                  <th>Cylinders</th>
                  <th>Refilling</th>
                  <th>Final</th>
                  <th>Dispatch / handover</th>
                  <th>Status</th>
                  <th className="w-10 !px-0"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {r.rows.map((x) => {
                  const rep = repairNeeded(x);
                  const st = stageOf(x);
                  return (
                    <tr key={x.id}>
                      <td>
                        <Link href={`${RECORD_BASE}/records/${x.id}`} className="font-bold text-brand-text tabular-nums hover:underline">{x.srNo}</Link>
                        <div className="text-xs whitespace-nowrap text-muted-foreground">{istDate(x.receiptDate)}</div>
                      </td>
                      <td>
                        <div className="font-medium">{x.receivedFrom}</div>
                        <div className="text-xs text-muted-foreground">
                          {x.contactPerson} · {x.broughtBy.by === "team" ? `by ${x.broughtBy.name}` : "by client"}
                        </div>
                      </td>
                      <td>
                        {x.lines.map((l) => (
                          <div key={l.type} className="text-sm">
                            <span className="whitespace-nowrap">{l.type} {fmtCap(l)} × <b>{l.nos}</b></span>
                            {l.condition !== "Ok" && <span className="ml-1.5 inline-block rounded bg-danger-bg px-1 text-xs font-semibold text-danger">{l.condition}</span>}
                          </div>
                        ))}
                      </td>
                      <td className={cn("min-w-32", !x.refillingDate && "gap")}>
                        {x.refillingDate ? (
                          <>
                            <div className="whitespace-nowrap">{istDate(x.refillingDate)}</div>
                            <div className="text-xs text-muted-foreground">
                              {x.technician}
                              {x.powderUsed && ` · ${x.powderUsed.qty} ${x.powderUsed.unit}`}
                            </div>
                          </>
                        ) : (
                          "pending"
                        )}
                      </td>
                      <td className={cn("whitespace-nowrap", rep > 0 && "gap")}>{!x.refillingDate ? "—" : rep > 0 ? `${rep} repair` : "Ok"}</td>
                      <td className="min-w-32">
                        {x.dispatchDate ? (
                          <>
                            <div className="whitespace-nowrap">{istDate(x.dispatchDate)}</div>
                            <div className="text-xs text-muted-foreground">
                              {x.clientRep ?? "—"}
                              {x.handoverCondition && ` · ${x.handoverCondition}`}
                            </div>
                          </>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </td>
                      <td>
                        <Badge tone={x.deliveryStatus === "Delivered" ? "green" : "yellow"}>{x.deliveryStatus}</Badge>
                        {st !== "delivered" && <div className="mt-1 text-xs text-muted-foreground">{STAGE[st].label}</div>}
                      </td>
                      <td className="!px-0">
                        <RowActions editHref={`${RECORD_BASE}/records/${x.id}/edit`} what={`Sr. No. ${x.srNo}`} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <ul className="flex flex-col gap-2 md:hidden">
            {r.rows.map((x) => {
              const rep = repairNeeded(x);
              return (
                <li key={x.id}>
                  <Link href={`${RECORD_BASE}/records/${x.id}`} className="block rounded-xl border bg-card p-4 shadow-card">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-brand-text">Sr. No. {x.srNo}</span>
                      <Badge tone={x.deliveryStatus === "Delivered" ? "green" : "yellow"}>{x.deliveryStatus}</Badge>
                    </div>
                    <p className="mt-1 font-medium">{x.receivedFrom}</p>
                    <p className="text-sm text-muted-foreground">
                      {istDate(x.receiptDate)} · {totalCylinders(x)} NOS · {x.lines.map((l) => l.type).join(", ")}
                    </p>
                    {(rep > 0 || !x.refillingDate) && (
                      <p className="mt-1 text-xs font-semibold text-danger">{[!x.refillingDate && "Refilling pending", rep > 0 && `${rep} repair needed`].filter(Boolean).join(" · ")}</p>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
          <Pager base={BASE} params={p} page={r.page} pages={r.pages} />
        </>
      )}
    </div>
  );
}
