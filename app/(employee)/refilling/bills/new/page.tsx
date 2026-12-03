import type { Metadata } from "next";
import { Camera } from "lucide-react";
import { PageHeader, ReadOnlyNote, Section } from "@/components/page";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox, Field, Input, Select, Textarea } from "@/components/ui/input";
import { todayIST } from "@/lib/format";
import { EXT_TYPES, TERMS } from "@/lib/refilling/data";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "New bill · Refilling" };

export default async function NewBillPage() {
  const user = await requireUser();
  return (
    <>
      <PageHeader back={{ href: "/refilling/bills", label: "Bills" }} title="New bill" description="Challan ya invoice banaiye. Detail fields aapke batane par final honge." />
      <form className="grid gap-4 lg:grid-cols-3">
        <div className="flex flex-col gap-4 lg:col-span-2">
          <Card>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <Field label="Bill type">
                <Select name="kind" defaultValue="challan">
                  <option value="challan">Delivery challan</option>
                  <option value="invoice">Tax invoice</option>
                </Select>
              </Field>
              <Field label="Date"><Input type="date" name="date" defaultValue={todayIST()} /></Field>
              <Field label="Customer"><Input name="customer" placeholder="Customer ka naam" /></Field>
              <Field label="Site"><Input name="site" placeholder="Site / branch" /></Field>
              <Field label="Mobile" hint="WhatsApp par bill bhejne ke liye"><Input name="mobile" inputMode="tel" placeholder="98xxxxxxxx" /></Field>
              <Field label="Reference (PO / work order)"><Input name="ref" placeholder="Optional" /></Field>
            </CardContent>
          </Card>
          <Card>
            <CardContent>
              <Section title="Cylinders" className="mb-0">
                <div className="flex flex-col gap-3">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="grid grid-cols-2 gap-2 sm:grid-cols-[2fr_1fr_1fr_1fr]">
                      <Select name={`type_${i}`} aria-label="Type" className="col-span-2 sm:col-span-1">
                        <option value="">Type chuniye</option>
                        {EXT_TYPES.map((t) => <option key={t}>{t}</option>)}
                      </Select>
                      <Input name={`cap_${i}`} placeholder="Capacity" aria-label="Capacity" />
                      <Input name={`qty_${i}`} type="number" min={1} placeholder="Qty" aria-label="Qty" />
                      {user.seeRates ? (
                        <Input name={`rate_${i}`} type="number" min={0} placeholder="Rate ₹" aria-label="Rate" className="col-span-2 sm:col-span-1" />
                      ) : (
                        <span className="col-span-2 flex items-center text-xs text-muted-foreground sm:col-span-1">Rate: hidden</span>
                      )}
                    </div>
                  ))}
                  <Button type="button" variant="outline" size="sm" className="self-start" disabled>+ Add line</Button>
                </div>
              </Section>
            </CardContent>
          </Card>
          <Card>
            <CardContent>
              <Section title="Photos (live camera)" className="mb-0">
                <label className="flex cursor-pointer flex-col items-center gap-2 rounded-lg border border-dashed px-4 py-8 text-center text-sm text-muted-foreground hover:bg-accent">
                  <Camera className="size-6 text-brand-text" />
                  Photo lijiye — time, GPS aur site stamp ke saath
                  <input type="file" accept="image/*" capture="environment" multiple className="sr-only" />
                </label>
              </Section>
            </CardContent>
          </Card>
        </div>
        <div className="flex flex-col gap-4">
          <Card>
            <CardContent>
              <Section title="Terms & conditions" className="mb-0">
                <div className="flex flex-col gap-2 text-sm">
                  {TERMS.map((t) => (
                    <label key={t.id} className="flex items-start gap-2">
                      <Checkbox name="terms" value={t.id} defaultChecked={t.isDefault} className="mt-0.5" />
                      <span><b>{t.title}</b> <span className="text-muted-foreground">· {t.appliesTo === "both" ? "Both" : t.appliesTo}</span></span>
                    </label>
                  ))}
                </div>
              </Section>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex flex-col gap-3">
              <Field label="Remarks"><Textarea name="remarks" placeholder="Optional" /></Field>
              <label className="flex items-start gap-2 text-sm">
                <Checkbox name="declare" className="mt-0.5" />
                Main declare karta/karti hoon ki upar di gayi details sahi hain.
              </label>
              <Button type="button" disabled>Save draft</Button>
              <Button type="button" variant="outline" disabled>Save &amp; send</Button>
              <ReadOnlyNote>Demo interface — save ka kaam agle step me judega.</ReadOnlyNote>
            </CardContent>
          </Card>
        </div>
      </form>
    </>
  );
}
