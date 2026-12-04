import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Camera, Check, Pencil, Printer, X } from "lucide-react";
import { DeleteButton } from "@/components/crud";
import { PageHeader } from "@/components/page";
import { Badge } from "@/components/ui/badge";
import { Button, LinkButton } from "@/components/ui/button";
import { inr, istDate } from "@/lib/format";
import { BILL_STATUS, EXT_TYPES, billTotal, cylinders, type Movement } from "@/lib/refilling/data";
import { getBill } from "@/lib/refilling/queries";
import { requireUser } from "@/lib/session";
import { cn } from "@/lib/utils";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const b = getBill(id);
  return { title: b ? `S. No. ${b.sNo}` : "Bill" };
}

function Row({ label, value, missing }: { label: string; value?: React.ReactNode; missing?: boolean }) {
  return (
    <div className="flex justify-between gap-3 border-b border-dashed py-2 text-sm last:border-0">
      <span className="text-muted-foreground">{label}</span>
      <span className={cn("text-right font-medium", missing && "text-danger")}>{value || "—"}</span>
    </div>
  );
}

function Signed({ ok }: { ok: boolean }) {
  return ok ? (
    <span className="inline-flex items-center gap-1 text-success"><Check className="size-4" /> Signed</span>
  ) : (
    <span className="inline-flex items-center gap-1 text-danger"><X className="size-4" /> Missing</span>
  );
}

function Box({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-xl border bg-card p-4 shadow-card sm:p-5", className)}>
      <h2 className="mb-2 text-sm font-bold uppercase tracking-wide">{title}</h2>
      {children}
    </section>
  );
}

function MovementBox({ title, word, m }: { title: string; word: string; m: Movement | null }) {
  return (
    <Box title={title}>
      {m ? (
        <>
          <Row label={`Date of ${word}`} value={istDate(m.date)} />
          <Row label="Time" value={m.time} />
          <Row label={`${word} Type`} value={m.type} />
          <Row label={`${word === "Pickup" ? "Pickup" : "Delivered"} By (Technician)`} value={m.technician} />
          <Row label={`Condition at ${word}`} value={m.condition} />
          <Row label={`Client Signature (At ${word})`} value={<Signed ok={m.clientSigned} />} />
          <Row label="Total No. of Cylinder" value={m.totalCylinders} />
        </>
      ) : (
        <p className="rounded-md bg-warning-bg px-3 py-6 text-center text-sm font-semibold text-warning">Delivery abhi pending hai</p>
      )}
    </Box>
  );
}

export default async function BillDetail({ params }: { params: Promise<{ id: string }> }) {
  const [{ id }, user] = await Promise.all([params, requireUser()]);
  const b = getBill(id);
  if (!b) notFound();
  const money = user.seeRates;

  return (
    <>
      <PageHeader
        back={{ href: "/refilling/bills", label: "Bills" }}
        title={
          <span className="flex flex-wrap items-center gap-2">
            S. No. <span className="text-safety-red tabular-nums">{b.sNo}</span>
            <Badge tone={BILL_STATUS[b.status].tone}>{BILL_STATUS[b.status].label}</Badge>
          </span>
        }
        description={`Challan / Invoice · ${istDate(b.date)} · entry by ${b.createdBy}`}
        actions={
          <>
            <LinkButton href={`/refilling/bills/${b.id}/edit`} size="sm"><Pencil /> Edit</LinkButton>
            <DeleteButton what={`S. No. ${b.sNo}`} />
            <Button variant="outline" size="sm" disabled><Printer /> Print / PDF</Button>
            <LinkButton href={`/refilling/photos?q=${b.sNo}`} variant="outline" size="sm"><Camera /> Photos ({b.photos})</LinkButton>
          </>
        }
      />
      <div className="flex flex-col gap-4">
        <Box title="Client Details">
          <div className="grid gap-x-8 sm:grid-cols-2">
            <Row label="Client Name" value={b.clientName} />
            <Row label="Site Name" value={b.siteName} />
            <Row label="Site Address" value={b.siteAddress} />
            <Row label="Contact Person" value={b.contactPerson} />
            <Row label="Contact Number" value={b.contactNumber ?? "Missing"} missing={!b.contactNumber} />
          </div>
        </Box>

        <div className="grid gap-4 lg:grid-cols-2">
          <MovementBox title="Pickup Details" word="Pickup" m={b.pickup} />
          <MovementBox title="Delivery Details" word="Delivery" m={b.delivery} />
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <Box title="Reason & condition">
            <Row label="Reason for Pickup" value={b.reason} />
            <Row label="Condition at Pickup" value={b.cylCondition} missing={b.cylCondition !== "Good"} />
          </Box>
          <Box title="Sign-off">
            <Row label="Client Signature" value={<Signed ok={b.clientSigned} />} />
            <Row label="Remarks" value={b.remarks} />
          </Box>
        </div>

        <Box title="Extinguisher Type & Quantity">
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr><th className="w-16">Sl No.</th><th>Type of Fire Extinguisher</th><th>Size</th><th className="num">Quantity</th></tr>
              </thead>
              <tbody>
                {EXT_TYPES.map((t, i) => {
                  const l = b.lines.find((x) => x.type === t);
                  return (
                    <tr key={t} className={l ? "" : "text-muted-foreground"}>
                      <td className="tabular-nums">{i + 1}</td>
                      <td className={l ? "font-semibold" : ""}>{t}</td>
                      <td>{l?.size ?? "—"}</td>
                      <td className="num">{l?.qty ?? "—"}</td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr><td colSpan={3} className="text-right font-bold">Total</td><td className="num font-bold">{cylinders(b)}</td></tr>
              </tfoot>
            </table>
          </div>
        </Box>

        {money && (
          <Box title="Billing (accounts)" className="watermark">
            <div className="watermark" data-watermark={`${user.name} · ${user.code}`}>
              <Row label="Amount" value={inr(b.amount)} />
              <Row label="GST 18%" value={inr(b.gst)} />
              <Row label="Total" value={<b>{inr(billTotal(b))}</b>} />
            </div>
          </Box>
        )}

        <p className="flex items-start gap-2 text-sm text-muted-foreground">
          <Check className="mt-0.5 size-4 shrink-0 text-success" />
          Note: Client must sign at both pickup and delivery. This slip will be used for internal record keeping and future reference.
        </p>
      </div>
    </>
  );
}
