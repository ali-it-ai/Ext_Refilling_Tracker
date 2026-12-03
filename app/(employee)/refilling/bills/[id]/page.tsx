import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Camera, Printer } from "lucide-react";
import { PageHeader, Section } from "@/components/page";
import { Badge } from "@/components/ui/badge";
import { Button, LinkButton } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { inr, istDate } from "@/lib/format";
import { BILL_STATUS, TERMS, billTotal } from "@/lib/refilling/data";
import { getBill } from "@/lib/refilling/queries";
import { requireUser } from "@/lib/session";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  return { title: getBill(id)?.no ?? "Bill" };
}

export default async function BillDetail({ params }: { params: Promise<{ id: string }> }) {
  const [{ id }, user] = await Promise.all([params, requireUser()]);
  const b = getBill(id);
  if (!b) notFound();
  const money = user.seeRates;
  const terms = TERMS.filter((t) => t.isDefault && (t.appliesTo === "both" || t.appliesTo === b.kind));

  return (
    <>
      <PageHeader
        back={{ href: "/refilling/bills", label: "Bills" }}
        title={<span className="flex flex-wrap items-center gap-2">{b.no} <Badge tone={BILL_STATUS[b.status].tone}>{BILL_STATUS[b.status].label}</Badge></span>}
        description={`${b.kind === "challan" ? "Delivery challan" : "Tax invoice"} · ${istDate(b.date)} · by ${b.createdBy}`}
        actions={
          <>
            <Button variant="outline" size="sm" disabled><Printer /> Print / PDF</Button>
            <LinkButton href={`/refilling/photos?q=${encodeURIComponent(b.no)}`} variant="outline" size="sm"><Camera /> Photos ({b.photos})</LinkButton>
          </>
        }
      />
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardContent>
            <Section title="Cylinders" className="mb-0">
              <div className={money ? "watermark overflow-x-auto" : "overflow-x-auto"} data-watermark={`${user.name} · ${user.code}`}>
                <table className="data-table">
                  <thead>
                    <tr><th>Type</th><th>Capacity</th><th className="num">Qty</th>{money && <><th className="num">Rate</th><th className="num">Amount</th></>}</tr>
                  </thead>
                  <tbody>
                    {b.lines.map((l, i) => (
                      <tr key={i}>
                        <td>{l.type}</td><td>{l.capacity}</td><td className="num">{l.qty}</td>
                        {money && <><td className="num">{inr(l.rate)}</td><td className="num">{inr(l.qty * l.rate)}</td></>}
                      </tr>
                    ))}
                  </tbody>
                  {money && (
                    <tfoot className="text-sm">
                      <tr><td colSpan={4} className="text-right text-muted-foreground">Sub-total</td><td className="num">{inr(b.amount)}</td></tr>
                      {b.gst > 0 && <tr><td colSpan={4} className="text-right text-muted-foreground">GST 18%</td><td className="num">{inr(b.gst)}</td></tr>}
                      <tr><td colSpan={4} className="text-right font-bold">Total</td><td className="num font-bold">{inr(billTotal(b))}</td></tr>
                    </tfoot>
                  )}
                </table>
              </div>
            </Section>
          </CardContent>
        </Card>
        <div className="flex flex-col gap-4">
          <Card>
            <CardContent className="text-sm">
              <Section title="Customer" className="mb-0">
                <p className="font-semibold">{b.customer}</p>
                <p className="text-muted-foreground">{b.site}</p>
                <p className={b.mobile ? "mt-1" : "mt-1 font-semibold text-danger"}>{b.mobile ?? "Mobile missing"}</p>
                {b.dueDate && <p className="mt-2 text-muted-foreground">Due: {istDate(b.dueDate)}</p>}
              </Section>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="text-sm">
              <Section title="Terms & conditions" className="mb-0">
                <ol className="list-decimal space-y-1 pl-4 text-muted-foreground">
                  {terms.map((t) => <li key={t.id}>{t.text}</li>)}
                </ol>
              </Section>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
