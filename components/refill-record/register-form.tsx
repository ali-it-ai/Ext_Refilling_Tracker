"use client";

import { useState } from "react";
import { Eye, Plus } from "lucide-react";
import { AddOption, DeleteButton, ExtraRows, useToast } from "@/components/crud";
import { ReadOnlyNote } from "@/components/page";
import { ChoiceChips } from "@/components/refilling/choice-chips";
import { Button, LinkButton } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/input";
import {
  ACCESSORIES,
  CLIENTS,
  DELIVERY_STATUSES,
  FINAL_CONDITIONS,
  HANDOVER_CONDITIONS,
  POWDER_UNITS,
  WORKS,
  type Accessory,
  type CylinderService,
  type FinalCondition,
  type RefillRecord,
  type Work,
} from "@/lib/refill-record/data";
import { RECORD_BASE } from "@/lib/refill-record/tabs";
import { dateInput } from "@/lib/format";
import { cn } from "@/lib/utils";
import { BrandList, LineRow, blankLine, toEditLine, type EditLine } from "./line-row";
import { MultiChips } from "./multi-chips";
import { Box } from "./ui";

type Line = EditLine & { cyl: CylinderService[]; extraAcc: string[]; extraWork: string[] };
const blankCyl = (): CylinderService => ({ accessories: [], work: [], final: "Ok" });
const fit = (cyl: CylinderService[], n: number) => Array.from({ length: n }, (_, j) => cyl[j] ?? blankCyl());

/** Small tag: this field also shows on the Pickup / Delivery phone screen */
function Shows({ on }: { on: "Pickup" | "Delivery" | "Pickup + Delivery" }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-warning-bg px-2 py-0.5 text-[0.65rem] font-semibold text-warning">
      <Eye className="size-3" /> {on} me dikhega
    </span>
  );
}

/** The full register (Service Manager). Selected fields reflect on the Pickup & Delivery screens. */
export function RegisterForm({ srNo, today, initial }: { srNo: number; today: string; initial?: RefillRecord }) {
  const x = initial;
  const [lines, setLines] = useState<Line[]>(() =>
    x
      ? x.lines.map((l, k) => ({ ...toEditLine(l, k), cyl: fit(x.refillingDate ? l.cylinders.map((c) => ({ ...c, accessories: [...c.accessories], work: [...c.work] })) : [], l.nos), extraAcc: [], extraWork: [] }))
      : [{ ...blankLine(0), cyl: [blankCyl()], extraAcc: [], extraWork: [] }],
  );
  const [seq, setSeq] = useState<number>(x ? x.lines.length : 1);
  const [brought, setBrought] = useState<"team" | "client">(x?.broughtBy.by ?? "team");
  const toast = useToast();
  const total = lines.reduce((s, l) => s + (l.nos || 0), 0);

  const setLine = (k: number, patch: Partial<Line>) => setLines((ls) => ls.map((l) => (l.k !== k ? l : { ...l, ...patch, cyl: patch.nos !== undefined ? fit(l.cyl, patch.nos) : l.cyl })));
  const setCyl = (k: number, j: number, patch: Partial<CylinderService>) => setLines((ls) => ls.map((l) => (l.k !== k ? l : { ...l, cyl: l.cyl.map((c, m) => (m === j ? { ...c, ...patch } : c)) })));
  const setAll = (k: number, patch: Partial<CylinderService>) => setLines((ls) => ls.map((l) => (l.k !== k ? l : { ...l, cyl: l.cyl.map((c) => ({ ...c, ...patch })) })));
  const addTo = (k: number, key: "extraAcc" | "extraWork", v: string) => setLines((ls) => ls.map((l) => (l.k === k && !l[key].includes(v) ? { ...l, [key]: [...l[key], v] } : l)));

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        toast.show(x ? "Demo — update abhi save nahi hota." : "Demo — entry abhi save nahi hoti. Asli app me pickup person ki list me aa jayegi.");
      }}
    >
      {toast.node}
      <BrandList />
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card px-4 py-3 shadow-card sm:px-5">
        <span className="font-bold">{x ? "Register entry edit karein" : "Naya register entry"}</span>
        <span className="text-sm text-muted-foreground">
          Sr. No. <b className="text-lg text-safety-red tabular-nums">{srNo}</b>
        </span>
      </div>

      <Box n="1" title="Receipt / client" action={<Shows on="Pickup + Delivery" />}>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="Date of receipt (entry)"><Input type="date" name="receipt_date" defaultValue={x ? dateInput(x.reqDate) : today} /></Field>
          <Field label="Received From (client)"><Input name="received_from" list="rr-clients" placeholder="Client ka naam" defaultValue={x?.receivedFrom} /></Field>
          <Field label="Contact Person"><Input name="contact_person" defaultValue={x?.contactPerson} /></Field>
          <Field label="Location / Address" className="sm:col-span-2"><Input name="address" placeholder="Poora address" defaultValue={x?.address} /></Field>
          <Field label="Contact number"><Input name="phone" inputMode="tel" placeholder="98xxxxxxxx" defaultValue={x?.phone} /></Field>
        </div>
        <datalist id="rr-clients">{CLIENTS.map(([c]) => <option key={c} value={c} />)}</datalist>
      </Box>

      <Box n="2" title="Pickup" hint="Cylinder brought by — our team ho toh naam aur pickup ki date. Ye pickup person ki list me aayega." action={<Shows on="Pickup" />}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex gap-1.5" role="radiogroup">
            {(
              [
                ["team", "Our team"],
                ["client", "By client"],
              ] as const
            ).map(([v, label]) => (
              <label key={v} className={cn("inline-flex min-h-10 cursor-pointer items-center rounded-full border px-4 text-sm font-medium", brought === v ? "border-brand bg-brand text-white" : "bg-card hover:bg-accent")}>
                <input type="radio" name="brought_by" value={v} checked={brought === v} onChange={() => setBrought(v)} className="sr-only" />
                {label}
              </label>
            ))}
          </div>
          {brought === "team" && (
            <>
              <Field label="Pickup person ka naam" className="sm:w-56"><Input name="brought_by_name" placeholder="Naam likhiye" defaultValue={x?.broughtBy.name ?? ""} /></Field>
              <Field label="Pickup date" className="sm:w-48"><Input type="date" name="pickup_plan" defaultValue={x ? dateInput(x.pickupPlan) : today} /></Field>
            </>
          )}
        </div>
        <Field label="Pickup person ke liye note"><Textarea name="sales_note" placeholder="Optional — jaise: gate pass security se lena" defaultValue={x?.salesNote ?? ""} /></Field>
      </Box>

      <Box n="3" title="Cylinders received" hint="Type, brand, capacity + unit, NOS, condition. Har type ki alag row." action={<Shows on="Pickup + Delivery" />}>
        <div className="flex flex-col gap-3">
          {lines.map((l, i) => (
            <LineRow key={l.k} l={l} i={i} conditionLabel="Condition (received)" onChange={(patch) => setLine(l.k, patch)} onDelete={() => setLines((ls) => ls.filter((q) => q.k !== l.k))} canDelete={lines.length > 1} />
          ))}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setLines((ls) => [...ls, { ...blankLine(seq), cyl: [blankCyl()], extraAcc: [], extraWork: [] }]);
                setSeq((n) => n + 1);
              }}
            >
              <Plus /> Nayi row jodein
            </Button>
            <span className="text-sm">
              Total cylinders: <b className="text-lg tabular-nums text-brand-text">{total}</b> NOS
            </span>
          </div>
          {x?.receiptDate && (
            <p className="rounded-md bg-muted px-3 py-2 text-xs text-muted-foreground">
              Pickup person ne tick kiye: {x.lines.map((l) => `${l.type} ${l.picked}/${l.nos}`).join(" · ")}
            </p>
          )}
        </div>
      </Box>

      <Box n="4" title="Refilling / service" hint="Accessories aur Work har cylinder ke liye alag — ek cylinder me kai chun sakte hain.">
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Refilling Date"><Input type="date" name="refilling_date" defaultValue={dateInput(x?.refillingDate)} /></Field>
          <Field label="Total quantity of powder used">
            <div className="flex gap-2">
              <Input name="powder_qty" type="number" min={0} step="0.1" inputMode="decimal" placeholder="0" defaultValue={x?.powderUsed?.qty} />
              <Select name="powder_unit" defaultValue={x?.powderUsed?.unit ?? "kg"} className="w-24 shrink-0" aria-label="Powder unit">
                {POWDER_UNITS.map((u) => <option key={u}>{u}</option>)}
              </Select>
            </div>
          </Field>
          <Field label="Name of technician"><Input name="technician" placeholder="Technician ka naam likhiye" defaultValue={x?.technician ?? ""} /></Field>
        </div>

        {lines.map((l, i) =>
          l.cyl.length === 0 ? null : (
            <div key={l.k} className="overflow-hidden rounded-lg border">
              <div className="flex flex-wrap items-center justify-between gap-2 bg-muted px-3 py-2">
                <p className="font-bold">
                  {l.type || "Type chuniye"} {l.capacity && `· ${l.capacity} ${l.unit === "kg" ? "kg" : "L"}`} <span className="font-normal text-muted-foreground">· {l.brand || "brand —"} · {l.cyl.length} NOS</span>
                </p>
                <div className="flex flex-wrap gap-1.5">
                  <AddOption label="Naya accessory" onAdd={(v) => addTo(l.k, "extraAcc", v)} />
                  <AddOption label="Naya work" onAdd={(v) => addTo(l.k, "extraWork", v)} />
                </div>
              </div>
              {l.cyl.length > 1 && (
                <div className="flex flex-col gap-2 border-b bg-brand-soft/40 px-3 py-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Shortcut — sab {l.cyl.length} cylinders par ek saath lagao</p>
                  <div className="flex flex-col gap-2 lg:flex-row lg:gap-6">
                    <MultiChips name={`l${i}_all_acc`} size="sm" options={[...ACCESSORIES, ...l.extraAcc]} value={commonOf(l.cyl.map((c) => c.accessories))} onChange={(v) => setAll(l.k, { accessories: v as Accessory[] })} />
                    <MultiChips name={`l${i}_all_work`} size="sm" options={[...WORKS, ...l.extraWork]} value={commonOf(l.cyl.map((c) => c.work))} onChange={(v) => setAll(l.k, { work: v as Work[] })} />
                  </div>
                </div>
              )}
              <ul className="divide-y">
                {l.cyl.map((c, j) => (
                  <li key={j} className="grid gap-2 px-3 py-3 lg:grid-cols-[4rem_1fr_1.3fr_10rem] lg:items-center">
                    <span className="text-sm font-semibold text-muted-foreground">#{j + 1}</span>
                    <div>
                      <p className="mb-1 text-xs font-semibold text-muted-foreground lg:hidden">Accessories used</p>
                      <MultiChips name={`l${i}_c${j}_acc`} size="sm" options={[...ACCESSORIES, ...l.extraAcc]} value={c.accessories} onChange={(v) => setCyl(l.k, j, { accessories: v as Accessory[] })} />
                    </div>
                    <div>
                      <p className="mb-1 text-xs font-semibold text-muted-foreground lg:hidden">Work performed</p>
                      <MultiChips name={`l${i}_c${j}_work`} size="sm" options={[...WORKS, ...l.extraWork]} value={c.work} onChange={(v) => setCyl(l.k, j, { work: v as Work[] })} />
                    </div>
                    <div>
                      <p className="mb-1 text-xs font-semibold text-muted-foreground lg:hidden">Final condition</p>
                      <Select
                        name={`l${i}_c${j}_final`}
                        value={c.final}
                        onChange={(e) => setCyl(l.k, j, { final: e.target.value as FinalCondition })}
                        aria-label={`Cylinder ${j + 1} final condition`}
                        className={cn(c.final === "Repair needed" && "border-danger text-danger")}
                      >
                        {FINAL_CONDITIONS.map((f) => <option key={f}>{f}</option>)}
                      </Select>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="hidden grid-cols-[4rem_1fr_1.3fr_10rem] gap-2 border-t bg-muted/40 px-3 py-1.5 text-xs font-semibold text-muted-foreground lg:grid">
                <span />
                <span>Accessories used</span>
                <span>Work performed</span>
                <span>Final condition</span>
              </div>
            </div>
          ),
        )}
      </Box>

      <Box n="5" title="Dispatch & handover" hint="Delivery person ki list me yahi naam, date aur client representative dikhega." action={<Shows on="Delivery" />}>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Dispatch / delivery date"><Input type="date" name="dispatch_date" defaultValue={dateInput(x?.deliveryPlan)} /></Field>
          <Field label="Delivery person ka naam"><Input name="delivery_by" placeholder="Naam likhiye" defaultValue={x?.deliveryBy ?? ""} /></Field>
          <Field label="Client Representative" hint="Order kisko handover karna hai"><Input name="client_rep" defaultValue={x?.clientRep ?? ""} /></Field>
          <Field label="Vehicle"><Input name="vehicle" placeholder="Optional" defaultValue={x?.vehicle ?? ""} /></Field>
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-semibold">Condition during handover</span>
          <ChoiceChips name="handover_condition" options={HANDOVER_CONDITIONS} otherName="handover_other" defaultValue={x?.handoverCondition ?? undefined} otherDefault={x?.handoverOther ?? undefined} />
          <span className="text-xs text-muted-foreground">Delivery person tick karega toh yahan apne aap aa jayega.</span>
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-semibold">Delivery status</span>
          <ChoiceChips name="delivery_status" options={DELIVERY_STATUSES} defaultValue={x?.deliveryStatus ?? "Pending"} />
          <span className="text-xs text-muted-foreground">Delivery person ki checklist complete hote hi “Delivered” ho jata hai. Na hua toh Pending.</span>
        </div>
      </Box>

      <Box n="6" title="Aur jaankari" hint="Register me koi aur cheez likhni ho toh apni row bana lijiye.">
        <ExtraRows name="extra" title="Apni rows" />
      </Box>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        {x ? (
          <>
            <Button type="submit">Update entry</Button>
            <LinkButton href={`${RECORD_BASE}/records/${x.id}`} variant="outline">Cancel</LinkButton>
            <DeleteButton what={`Sr. No. ${x.srNo}`} />
          </>
        ) : (
          <Button type="submit"><Plus /> Add entry</Button>
        )}
        <ReadOnlyNote>Demo interface — save agle step me judega.</ReadOnlyNote>
      </div>
    </form>
  );
}

/** values ticked on every cylinder (for the "sab par" shortcut row) */
function commonOf(lists: string[][]) {
  if (lists.length === 0) return [];
  return lists[0].filter((v) => lists.every((l) => l.includes(v)));
}
