import type { Metadata } from "next";
import Link from "next/link";
import { ActiveFilters, Chip, Pager, SearchForm } from "@/components/filters";
import { EmptyState } from "@/components/page";
import { Badge } from "@/components/ui/badge";
import { inr, istDate, num } from "@/lib/format";
import { BILL_STATUS, billTotal, cylinders, type BillStatus } from "@/lib/refilling/data";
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
        <SearchForm base={BASE} params={p} placeholder="Bill no., customer, site, mobile, type…" />
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
          <Chip href={hrefWith(BASE, p, { kind: undefined })} active={!p.kind} label="Sab" />
          <Chip href={hrefWith(BASE, p, { kind: "challan" })} active={p.kind === "challan"} label="Challan" />
          <Chip href={hrefWith(BASE, p, { kind: "invoice" })} active={p.kind === "invoice"} label="Invoice" />
          <span className="mx-1 w-px bg-border" />
          <Chip href={hrefWith(BASE, p, { mine: p.mine ? undefined : "1" })} active={p.mine === "1"} label="Mere" />
        </div>
      </div>

      {/* Status chips with counts */}
      <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
        <Chip href={hrefWith(BASE, p, { status: undefined })} active={!p.status} label="All" count={r.statusCounts.all} />
        {(Object.keys(BILL_STATUS) as BillStatus[]).map((s) => (
          <Chip key={s} href={hrefWith(BASE, p, { status: s })} active={p.status === s} label={BILL_STATUS[s].label} count={r.statusCounts[s] ?? 0} />
        ))}
        <span className="mx-1 w-px shrink-0 bg-border" />
        {/* Gaps are visible */}
        <Chip href={hrefWith(BASE, p, { photos: p.photos ? undefined : "missing" })} active={p.photos === "missing"} label="Photo missing" count={r.missingPhotos} tone="danger" />
        <Chip href={hrefWith(BASE, p, { mobile: p.mobile ? undefined : "missing" })} active={p.mobile === "missing"} label="Mobile missing" count={r.missingMobile} tone="danger" />
      </div>

      <ActiveFilters
        base={BASE}
        params={p}
        labels={{
          q: (v) => `“${v}”`,
          kind: (v) => (v === "challan" ? "Challan" : "Invoice"),
          status: (v) => BILL_STATUS[v as BillStatus]?.label ?? v,
          mine: () => "Mere",
          photos: () => "Photo missing",
          mobile: () => "Mobile missing",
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
                  <th>Bill no.</th>
                  <th>Date</th>
                  <th>Customer / site</th>
                  <th>Mobile</th>
                  <th className="num">Cylinders</th>
                  {money && <th className="num">Amount</th>}
                  <th>Photos</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {r.rows.map((b) => (
                  <tr key={b.id}>
                    <td>
                      <Link href={`/refilling/bills/${b.id}`} className="font-semibold text-brand-text hover:underline">{b.no}</Link>
                      <div className="text-xs text-muted-foreground">{b.kind === "challan" ? "Challan" : "Invoice"}</div>
                    </td>
                    <td className="whitespace-nowrap">{istDate(b.date)}</td>
                    <td>
                      <div className="font-medium">{b.customer}</div>
                      <div className="text-xs text-muted-foreground">{b.site}</div>
                    </td>
                    <td className={cn(!b.mobile && "gap")}>{b.mobile ?? "missing"}</td>
                    <td className="num">{cylinders(b)}</td>
                    {money && <td className="num">{inr(billTotal(b))}</td>}
                    <td className={cn(b.photos === 0 && "gap")}>{b.photos === 0 ? "missing" : b.photos}</td>
                    <td><Badge tone={BILL_STATUS[b.status].tone}>{BILL_STATUS[b.status].label}</Badge></td>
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
                    <span className="font-semibold text-brand-text">{b.no}</span>
                    <Badge tone={BILL_STATUS[b.status].tone}>{BILL_STATUS[b.status].label}</Badge>
                  </div>
                  <p className="mt-1 font-medium">{b.customer}</p>
                  <p className="text-sm text-muted-foreground">{istDate(b.date)} · {cylinders(b)} cylinders{money && ` · ${inr(billTotal(b))}`}</p>
                  {(b.photos === 0 || !b.mobile) && (
                    <p className="mt-1 text-xs font-semibold text-danger">{[b.photos === 0 && "Photo missing", !b.mobile && "Mobile missing"].filter(Boolean).join(" · ")}</p>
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
