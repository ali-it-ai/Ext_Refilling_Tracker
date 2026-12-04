import type { Metadata } from "next";
import Link from "next/link";
import { RowActions } from "@/components/crud";
import { ActiveFilters, Chip, Pager, SearchForm } from "@/components/filters";
import { EmptyState } from "@/components/page";
import { Badge } from "@/components/ui/badge";
import { inr, istDate, num } from "@/lib/format";
import { BILL_STATUS, billTotal, cylinders, signMissing, type BillStatus } from "@/lib/refilling/data";
import { queryBills } from "@/lib/refilling/queries";
import { requireUser } from "@/lib/session";
import { flat, hrefWith } from "@/lib/url";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Bills · Refilling" };

const BASE = "/refilling/bills";

export default async function BillsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [raw, user] = await Promise.all([searchParams, requireUser()]);
  const p = flat(raw);
  const r = queryBills(p, user.name);
  const money = user.seeRates;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <SearchForm base={BASE} params={p} placeholder="S. No., client, site, contact, technician…" />
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
          <Chip href={hrefWith(BASE, p, { stage: undefined })} active={!p.stage} label="Sab" />
          <Chip href={hrefWith(BASE, p, { stage: "pending" })} active={p.stage === "pending"} label="Delivery pending" count={r.pending} />
          <Chip href={hrefWith(BASE, p, { stage: "delivered" })} active={p.stage === "delivered"} label="Delivered" count={r.delivered} />
          <span className="mx-1 w-px shrink-0 bg-border" />
          <Chip href={hrefWith(BASE, p, { mine: p.mine ? undefined : "1" })} active={p.mine === "1"} label="Mere" />
        </div>
      </div>

      {/* Status chips with counts + visible gaps */}
      <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
        <Chip href={hrefWith(BASE, p, { status: undefined })} active={!p.status} label="All" count={r.statusCounts.all} />
        {(Object.keys(BILL_STATUS) as BillStatus[]).map((s) => (
          <Chip key={s} href={hrefWith(BASE, p, { status: s })} active={p.status === s} label={BILL_STATUS[s].label} count={r.statusCounts[s] ?? 0} />
        ))}
        <span className="mx-1 w-px shrink-0 bg-border" />
        <Chip href={hrefWith(BASE, p, { sign: p.sign ? undefined : "missing" })} active={p.sign === "missing"} label="Signature missing" count={r.missingSign} tone="danger" />
        <Chip href={hrefWith(BASE, p, { photos: p.photos ? undefined : "missing" })} active={p.photos === "missing"} label="Photo missing" count={r.missingPhotos} tone="danger" />
        <Chip href={hrefWith(BASE, p, { mobile: p.mobile ? undefined : "missing" })} active={p.mobile === "missing"} label="Contact no. missing" count={r.missingMobile} tone="danger" />
      </div>

      <ActiveFilters
        base={BASE}
        params={p}
        labels={{
          q: (v) => `“${v}”`,
          stage: (v) => (v === "pending" ? "Delivery pending" : "Delivered"),
          status: (v) => BILL_STATUS[v as BillStatus]?.label ?? v,
          reason: (v) => `Reason: ${v}`,
          mine: () => "Mere",
          sign: () => "Signature missing",
          photos: () => "Photo missing",
          mobile: () => "Contact no. missing",
          from: (v) => `From ${istDate(v)}`,
          to: (v) => `To ${istDate(v)}`,
        }}
      />

      <p className="text-sm text-muted-foreground">
        <b className="text-foreground">{num(r.total)}</b> bills
        {money && (
          <>
            {" "}· total <b className="text-foreground">{inr(r.amount)}</b>
          </>
        )}
      </p>

      {r.rows.length === 0 ? (
        <EmptyState title="Koi bill nahi mila">Filter badal kar dekhiye, ya “Sab filter hatayein” dabaiye.</EmptyState>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-x-auto rounded-xl border bg-card shadow-card md:block">
            <table className="data-table">
              <thead>
                <tr>
                  <th>S. No.</th>
                  <th>Client / site / contact</th>
                  <th>Pickup</th>
                  <th>Delivery</th>
                  <th className="num">Cylinders</th>
                  {money && <th className="num">Amount</th>}
                  <th>Sign</th>
                  <th>Status</th>
                  <th className="w-10 !px-0"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {r.rows.map((b) => (
                  <tr key={b.id}>
                    <td>
                      <Link href={`/refilling/bills/${b.id}`} className="font-bold text-brand-text tabular-nums hover:underline">{b.sNo}</Link>
                      <div className="text-xs whitespace-nowrap text-muted-foreground">{istDate(b.date)}</div>
                    </td>
                    <td className="min-w-56">
                      <div className="font-medium">{b.clientName} <span className="font-normal text-muted-foreground">· {b.siteName}</span></div>
                      <div className="text-xs text-muted-foreground">
                        {b.contactPerson} ·{" "}
                        {b.contactNumber ?? <span className="rounded bg-danger-bg px-1 font-semibold text-danger">number missing</span>}
                      </div>
                    </td>
                    <td className="whitespace-nowrap">
                      <div>{istDate(b.pickup.date)}</div>
                      <div className="text-xs text-muted-foreground">{b.pickup.technician}</div>
                    </td>
                    <td className="whitespace-nowrap">
                      {b.delivery ? (
                        <>
                          <div>{istDate(b.delivery.date)}</div>
                          <div className="text-xs text-muted-foreground">{b.delivery.technician}</div>
                        </>
                      ) : (
                        <Badge tone="yellow">Pending</Badge>
                      )}
                    </td>
                    <td className="num">
                      <div>{cylinders(b)}</div>
                      <div className="text-xs text-muted-foreground">{b.reason}</div>
                    </td>
                    {money && <td className="num">{inr(billTotal(b))}</td>}
                    <td className={cn(signMissing(b) && "gap")}>{signMissing(b) ? "missing" : "✓"}</td>
                    <td><Badge tone={BILL_STATUS[b.status].tone}>{BILL_STATUS[b.status].label}</Badge></td>
                    <td className="!px-0"><RowActions editHref={`/refilling/bills/${b.id}/edit`} what={`S. No. ${b.sNo}`} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {/* Phone cards */}
          <ul className="flex flex-col gap-2 md:hidden">
            {r.rows.map((b) => (
              <li key={b.id}>
                <Link href={`/refilling/bills/${b.id}`} className="block rounded-xl border bg-card p-4 shadow-card">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-brand-text">S. No. {b.sNo}</span>
                    {b.delivery ? <Badge tone={BILL_STATUS[b.status].tone}>{BILL_STATUS[b.status].label}</Badge> : <Badge tone="yellow">Delivery pending</Badge>}
                  </div>
                  <p className="mt-1 font-medium">{b.clientName} · <span className="text-muted-foreground">{b.siteName}</span></p>
                  <p className="text-sm text-muted-foreground">
                    {istDate(b.date)} · {cylinders(b)} cylinders · {b.reason}
                    {money && ` · ${inr(billTotal(b))}`}
                  </p>
                  {(b.photos === 0 || !b.contactNumber || signMissing(b)) && (
                    <p className="mt-1 text-xs font-semibold text-danger">
                      {[signMissing(b) && "Signature missing", b.photos === 0 && "Photo missing", !b.contactNumber && "Contact no. missing"].filter(Boolean).join(" · ")}
                    </p>
                  )}
                </Link>
              </li>
            ))}
          </ul>
          <Pager base={BASE} params={p} page={r.page} pages={r.pages} />
        </>
      )}
    </div>
  );
}
