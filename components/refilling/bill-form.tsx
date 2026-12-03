"use client";

import { useState } from "react";
import { Camera, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/input";
import { ReadOnlyNote } from "@/components/page";
import { ChoiceChips } from "./choice-chips";
import { SignaturePad } from "./signature-pad";
import { BOX_CONDITIONS, CYL_CONDITIONS, DELIVERY_TYPES, EXT_TYPES, PICKUP_TYPES, REASONS, SIZES, TECHS } from "@/lib/refilling/data";

function Box({ title, children, hint }: { title: string; children: React.ReactNode; hint?: string }) {
  return (
    <section className="flex flex-col gap-4 rounded-xl border bg-card p-4 shadow-card sm:p-5">
      <div>
        <h2 className="text-base font-bold uppercase tracking-wide">{title}</h2>
        {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      </div>
      {children}
    </section>
  );
}

function Movement({ prefix, title, types, hint, total }: { prefix: "pickup" | "delivery"; title: string; types: readonly string[]; hint?: string; total: number }) {
  const word = prefix === "pickup" ? "Pickup" : "Delivery";
  return (
    <Box title={title} hint={hint}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label={`Date of ${word}`}><Input type="date" name={`${prefix}_date`} /></Field>
        <Field label="Time"><Input type="time" name={`${prefix}_time`} /></Field>
        <Field label={`${word} Type`}>
          <Select name={`${prefix}_type`} defaultValue="">
            <option value="">Chuniye</option>
            {types.map((t) => <option key={t}>{t}</option>)}
          </Select>
        </Field>
        <Field label={`${prefix === "pickup" ? "Pickup" : "Delivered"} By (Technician)`}>
          <Select name={`${prefix}_by`} defaultValue="">
            <option value="">Chuniye</option>
            {TECHS.map((t) => <option key={t}>{t}</option>)}
          </Select>
        </Field>
      </div>
      <div className="flex flex-col gap-1.5">
        <span className="text-sm font-semibold">Condition at {word}</span>
        <ChoiceChips name={`${prefix}_condition`} options={BOX_CONDITIONS} otherName={`${prefix}_condition_other`} />
      </div>
      <SignaturePad name={`${prefix}_client_sign`} label={`Client Signature (At ${word})`} />
      <div className="flex items-center justify-between rounded-md bg-muted px-3 py-2 text-sm">
        <span className="font-semibold">Total No. of Cylinder</span>
        <span className="text-lg font-bold tabular-nums text-brand-text">{total}</span>
      </div>
    </Box>
  );
}

export function BillForm({ sNo, today }: { sNo: number; today: string }) {
  const [qty, setQty] = useState<Record<string, number>>({});
  const total = Object.values(qty).reduce((s, n) => s + (n || 0), 0);

  return (
    <form className="flex flex-col gap-4" onSubmit={(e) => e.preventDefault()}>
      {/* Slip head — like the printed book */}
      <div className="flex flex-col gap-3 rounded-xl border bg-card p-4 shadow-card sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <span className="self-start rounded-md bg-[#141414] px-4 py-2 text-base font-bold tracking-wide text-white">CHALLAN / INVOICE</span>
        <div className="flex flex-wrap items-end gap-4">
          <div>
            <p className="text-xs font-semibold text-muted-foreground">S. No.</p>
            <p className="text-3xl leading-none font-bold tabular-nums text-safety-red">{sNo}</p>
          </div>
          <Field label="Date" className="w-44"><Input type="date" name="date" defaultValue={today} /></Field>
        </div>
      </div>

      <Box title="Client Details">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Client Name"><Input name="client_name" placeholder="Client / company ka naam" /></Field>
          <Field label="Site Name"><Input name="site_name" placeholder="Branch / building" /></Field>
          <Field label="Site Address" className="sm:col-span-2"><Input name="site_address" placeholder="Poora address" /></Field>
          <Field label="Contact Person"><Input name="contact_person" /></Field>
          <Field label="Contact Number"><Input name="contact_number" inputMode="tel" placeholder="98xxxxxxxx" /></Field>
        </div>
      </Box>

      <div className="grid gap-4 lg:grid-cols-2">
        <Movement prefix="pickup" title="Pickup Details" types={PICKUP_TYPES} total={total} />
        <Movement prefix="delivery" title="Delivery Details" types={DELIVERY_TYPES} total={total} hint="Delivery ke waqt bhariye — abhi khaali chhod sakte hain." />
      </div>

      <Box title="Pickup reason & condition">
        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-semibold">Reason for Pickup</span>
          <ChoiceChips name="reason" options={REASONS} defaultValue="Refilling" otherName="reason_other" />
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-semibold">Condition at Pickup</span>
          <ChoiceChips name="cyl_condition" options={CYL_CONDITIONS} otherName="cyl_condition_other" />
        </div>
      </Box>

      <Box title="Extinguisher Type & Quantity">
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th className="w-10 !px-2 sm:w-16 sm:!px-3">Sl</th>
                <th><span className="sm:hidden">Type</span><span className="hidden sm:inline">Type of Fire Extinguisher</span></th>
                <th>Size</th>
                <th className="num w-20 sm:w-32">Qty</th>
              </tr>
            </thead>
            <tbody>
              {EXT_TYPES.map((t, i) => (
                <tr key={t}>
                  <td className="!px-2 text-muted-foreground tabular-nums sm:!px-3">{i + 1}</td>
                  <td className="font-semibold">{t}</td>
                  <td className="!px-1.5 sm:!px-3">
                    <Input name={`size_${t}`} list={`sizes_${t}`} placeholder="Size" aria-label={`${t} size`} />
                    <datalist id={`sizes_${t}`}>{SIZES[t].map((s) => <option key={s} value={s} />)}</datalist>
                  </td>
                  <td className="!px-1.5 sm:!px-3">
                    <Input
                      name={`qty_${t}`}
                      type="number"
                      min={0}
                      inputMode="numeric"
                      placeholder="0"
                      className="text-right"
                      aria-label={`${t} quantity`}
                      onChange={(e) => setQty((q) => ({ ...q, [t]: Number(e.target.value) || 0 }))}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={3} className="text-right font-bold">Total</td>
                <td className="num text-base font-bold">{total}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </Box>

      <Box title="Sign-off">
        <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
          <SignaturePad name="client_sign" label="Client Signature" />
          <Field label="Date"><Input type="date" name="sign_date" defaultValue={today} /></Field>
        </div>
        <Field label="Remarks (If Any)"><Textarea name="remarks" placeholder="Optional" /></Field>
        <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-dashed px-4 py-4 text-sm text-muted-foreground hover:bg-accent">
          <Camera className="size-5 shrink-0 text-brand-text" />
          Photo lijiye (pickup ke cylinders) — time + GPS stamp ke saath
          <input type="file" accept="image/*" capture="environment" multiple className="sr-only" />
        </label>
        <p className="flex items-start gap-2 text-sm">
          <Check className="mt-0.5 size-4 shrink-0 text-success" />
          <span><b>Note:</b> Client must sign at both pickup and delivery. This slip will be used for internal record keeping and future reference.</span>
        </p>
      </Box>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <Button type="submit" disabled>Save</Button>
        <Button type="button" variant="outline" disabled>Save &amp; print</Button>
        <ReadOnlyNote>Demo interface — save ka kaam agle step me judega.</ReadOnlyNote>
      </div>
    </form>
  );
}
