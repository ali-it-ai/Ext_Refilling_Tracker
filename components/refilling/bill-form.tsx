"use client";

import { useState } from "react";
import { Camera, Check, Plus, Trash2 } from "lucide-react";
import { DeleteButton, ExtraRows, useToast } from "@/components/crud";
import { Button, LinkButton } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/input";
import { ReadOnlyNote } from "@/components/page";
import { ChoiceChips } from "./choice-chips";
import { SignaturePad } from "./signature-pad";
import { BOX_CONDITIONS, CYL_CONDITIONS, DELIVERY_TYPES, EXT_TYPES, PICKUP_TYPES, REASONS, SIZES, TECHS, type Bill, type Movement as MovementData } from "@/lib/refilling/data";
import { dateInput, timeInput } from "@/lib/format";

type ExtRow = { k: number; type: string; fixed: boolean; size: string; qty: number };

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

function Movement({ prefix, title, types, hint, total, m }: { prefix: "pickup" | "delivery"; title: string; types: readonly string[]; hint?: string; total: number; m?: MovementData | null }) {
  const word = prefix === "pickup" ? "Pickup" : "Delivery";
  return (
    <Box title={title} hint={hint}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label={`Date of ${word}`}><Input type="date" name={`${prefix}_date`} defaultValue={dateInput(m?.date)} /></Field>
        <Field label="Time"><Input type="time" name={`${prefix}_time`} defaultValue={timeInput(m?.time)} /></Field>
        <Field label={`${word} Type`}>
          <Select name={`${prefix}_type`} defaultValue={m?.type ?? ""}>
            <option value="">Chuniye</option>
            {types.map((t) => <option key={t}>{t}</option>)}
          </Select>
        </Field>
        <Field label={`${prefix === "pickup" ? "Pickup" : "Delivered"} By (Technician)`}>
          <Select name={`${prefix}_by`} defaultValue={m?.technician ?? ""}>
            <option value="">Chuniye</option>
            {TECHS.map((t) => <option key={t}>{t}</option>)}
          </Select>
        </Field>
      </div>
      <div className="flex flex-col gap-1.5">
        <span className="text-sm font-semibold">Condition at {word}</span>
        <ChoiceChips name={`${prefix}_condition`} options={BOX_CONDITIONS} otherName={`${prefix}_condition_other`} defaultValue={m?.condition} />
      </div>
      <SignaturePad name={`${prefix}_client_sign`} label={`Client Signature (At ${word})`} />
      <div className="flex items-center justify-between rounded-md bg-muted px-3 py-2 text-sm">
        <span className="font-semibold">Total No. of Cylinder</span>
        <span className="text-lg font-bold tabular-nums text-brand-text">{total}</span>
      </div>
    </Box>
  );
}

export function BillForm({ sNo, today, initial }: { sNo: number; today: string; initial?: Bill }) {
  const b = initial;
  const [rows, setRows] = useState<ExtRow[]>(() =>
    EXT_TYPES.map((t, k) => {
      const l = b?.lines.find((x) => x.type === t);
      return { k, type: t, fixed: true, size: l?.size ?? "", qty: l?.qty ?? 0 };
    }),
  );
  const [seq, setSeq] = useState<number>(EXT_TYPES.length);
  const total = rows.reduce((s, r) => s + (r.qty || 0), 0);
  const setRow = (k: number, patch: Partial<ExtRow>) => setRows((rs) => rs.map((r) => (r.k === k ? { ...r, ...patch } : r)));
  const toast = useToast();

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        toast.show(b ? "Demo — update abhi save nahi hota." : "Demo — bill abhi save nahi hota.");
      }}
    >
      {toast.node}
      {/* Slip head — like the printed book */}
      <div className="flex flex-col gap-3 rounded-xl border bg-card p-4 shadow-card sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <span className="self-start rounded-md bg-[#141414] px-4 py-2 text-base font-bold tracking-wide text-white">CHALLAN / INVOICE</span>
        <div className="flex flex-wrap items-end gap-4">
          <div>
            <p className="text-xs font-semibold text-muted-foreground">S. No.</p>
            <p className="text-3xl leading-none font-bold tabular-nums text-safety-red">{sNo}</p>
          </div>
          <Field label="Date" className="w-44"><Input type="date" name="date" defaultValue={b ? dateInput(b.date) : today} /></Field>
        </div>
      </div>

      <Box title="Client Details">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Client Name"><Input name="client_name" placeholder="Client / company ka naam" defaultValue={b?.clientName} /></Field>
          <Field label="Site Name"><Input name="site_name" placeholder="Branch / building" defaultValue={b?.siteName} /></Field>
          <Field label="Site Address" className="sm:col-span-2"><Input name="site_address" placeholder="Poora address" defaultValue={b?.siteAddress} /></Field>
          <Field label="Contact Person"><Input name="contact_person" defaultValue={b?.contactPerson} /></Field>
          <Field label="Contact Number"><Input name="contact_number" inputMode="tel" placeholder="98xxxxxxxx" defaultValue={b?.contactNumber ?? ""} /></Field>
        </div>
      </Box>

      <div className="grid gap-4 lg:grid-cols-2">
        <Movement prefix="pickup" title="Pickup Details" types={PICKUP_TYPES} total={total} m={b?.pickup} />
        <Movement prefix="delivery" title="Delivery Details" types={DELIVERY_TYPES} total={total} hint="Delivery ke waqt bhariye — abhi khaali chhod sakte hain." m={b?.delivery} />
      </div>

      <Box title="Pickup reason & condition">
        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-semibold">Reason for Pickup</span>
          <ChoiceChips name="reason" options={REASONS} defaultValue={b?.reason ?? "Refilling"} otherName="reason_other" />
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-semibold">Condition at Pickup</span>
          <ChoiceChips name="cyl_condition" options={CYL_CONDITIONS} otherName="cyl_condition_other" defaultValue={b?.cylCondition} />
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
              {rows.map((r, i) => (
                <tr key={r.k}>
                  <td className="!px-2 text-muted-foreground tabular-nums sm:!px-3">{i + 1}</td>
                  <td className="font-semibold">
                    {r.fixed ? (
                      r.type
                    ) : (
                      <div className="flex items-center gap-1">
                        <Input name={`custom_type_${r.k}`} value={r.type} onChange={(e) => setRow(r.k, { type: e.target.value })} placeholder="Type likhiye" aria-label={`Row ${i + 1} type`} autoFocus />
                        <button type="button" onClick={() => setRows((rs) => rs.filter((x) => x.k !== r.k))} aria-label={`Row ${i + 1} delete`} title="Row delete" className="flex size-9 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-danger-bg hover:text-danger">
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                    )}
                  </td>
                  <td className="!px-1.5 sm:!px-3">
                    <Input name={r.fixed ? `size_${r.type}` : `custom_size_${r.k}`} list={r.fixed ? `sizes_${r.type}` : undefined} value={r.size} onChange={(e) => setRow(r.k, { size: e.target.value })} placeholder="Size" aria-label={`${r.type || `Row ${i + 1}`} size`} />
                    {r.fixed && <datalist id={`sizes_${r.type}`}>{SIZES[r.type as keyof typeof SIZES].map((s) => <option key={s} value={s} />)}</datalist>}
                  </td>
                  <td className="!px-1.5 sm:!px-3">
                    <Input
                      name={r.fixed ? `qty_${r.type}` : `custom_qty_${r.k}`}
                      type="number"
                      min={0}
                      inputMode="numeric"
                      placeholder="0"
                      className="text-right"
                      aria-label={`${r.type || `Row ${i + 1}`} quantity`}
                      value={r.qty || ""}
                      onChange={(e) => setRow(r.k, { qty: Number(e.target.value) || 0 })}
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
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="self-start"
          onClick={() => {
            setRows((rs) => [...rs, { k: seq, type: "", fixed: false, size: "", qty: 0 }]);
            setSeq((n) => n + 1);
          }}
        >
          <Plus /> Nayi row jodein
        </Button>
      </Box>

      <Box title="Sign-off">
        <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
          <SignaturePad name="client_sign" label="Client Signature" />
          <Field label="Date"><Input type="date" name="sign_date" defaultValue={today} /></Field>
        </div>
        <Field label="Remarks (If Any)"><Textarea name="remarks" placeholder="Optional" defaultValue={b?.remarks} /></Field>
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

      <Box title="Aur jaankari" hint="Slip me koi aur cheez likhni ho toh apni row bana lijiye.">
        <ExtraRows name="extra" title="Apni rows" />
      </Box>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        {b ? (
          <>
            <Button type="submit">Update bill</Button>
            <LinkButton href={`/refilling/bills/${b.id}`} variant="outline">Cancel</LinkButton>
            <DeleteButton what={`S. No. ${b.sNo}`} />
          </>
        ) : (
          <>
            <Button type="submit"><Plus /> Add bill</Button>
            <Button type="button" variant="outline" disabled>Save &amp; print</Button>
          </>
        )}
        <ReadOnlyNote>Demo interface — save ka kaam agle step me judega.</ReadOnlyNote>
      </div>
    </form>
  );
}
