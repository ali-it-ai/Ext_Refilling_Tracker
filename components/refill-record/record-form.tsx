"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { AddOption, DeleteButton, ExtraRows, useToast } from "@/components/crud";
import { Button, LinkButton } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/input";
import { ReadOnlyNote } from "@/components/page";
import { ChoiceChips } from "@/components/refilling/choice-chips";
import { MultiChips } from "./multi-chips";
import {
  ACCESSORIES,
  CAP_UNITS,
  CLIENTS,
  DELIVERY_STATUSES,
  EXT_TYPES,
  FINAL_CONDITIONS,
  HANDOVER_CONDITIONS,
  POWDER_UNITS,
  RECEIVED_CONDITIONS,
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

const MAX_CYL = 50;

const OTHER = "__other";

type Line = { type: string; custom: boolean; capacity: string; unit: string; nos: number; condition: string; cyl: CylinderService[]; extraAcc: string[]; extraWork: string[] };

const blankCyl = (): CylinderService => ({ accessories: [], work: [], final: "Ok" });
const blankLine = (): Line => ({ type: "", custom: false, capacity: "", unit: "kg", nos: 1, condition: "Ok", cyl: [blankCyl()], extraAcc: [], extraWork: [] });

function linesFrom(x: RefillRecord): Line[] {
  return x.lines.map((l) => ({
    type: l.type,
    custom: !(EXT_TYPES as readonly string[]).includes(l.type),
    capacity: String(l.capacity),
    unit: l.unit,
    nos: l.nos,
    condition: l.condition,
    cyl: l.cylinders.map((c) => ({ ...c, accessories: [...c.accessories], work: [...c.work] })),
    extraAcc: [],
    extraWork: [],
  }));
}

function Box({ n, title, hint, children }: { n: string; title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-4 rounded-xl border bg-card p-4 shadow-card sm:p-5">
      <div className="flex items-start gap-3">
        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand text-xs font-bold text-white">{n}</span>
        <div>
          <h2 className="text-base font-bold uppercase tracking-wide">{title}</h2>
          {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}

export function RecordForm({ srNo, today, initial }: { srNo: number; today: string; initial?: RefillRecord }) {
  const x = initial;
  const [lines, setLines] = useState<Line[]>(() => (x ? linesFrom(x) : [blankLine()]));
  const [brought, setBrought] = useState<"team" | "client">(x?.broughtBy.by ?? "team");
  const toast = useToast();
  const total = lines.reduce((s, l) => s + (l.nos || 0), 0);

  const setLine = (i: number, patch: Partial<Line>) =>
    setLines((ls) =>
      ls.map((l, k) => {
        if (k !== i) return l;
        const next = { ...l, ...patch };
        if (patch.nos !== undefined) {
          const n = Math.min(MAX_CYL, Math.max(0, patch.nos));
          next.cyl = Array.from({ length: n }, (_, j) => l.cyl[j] ?? blankCyl());
        }
        return next;
      }),
    );
  const setCyl = (i: number, j: number, patch: Partial<CylinderService>) =>
    setLines((ls) => ls.map((l, k) => (k !== i ? l : { ...l, cyl: l.cyl.map((c, m) => (m === j ? { ...c, ...patch } : c)) })));
  const setAll = (i: number, patch: Partial<CylinderService>) =>
    setLines((ls) => ls.map((l, k) => (k !== i ? l : { ...l, cyl: l.cyl.map((c) => ({ ...c, ...patch })) })));

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        toast.show(x ? "Demo — update abhi save nahi hota." : "Demo — record abhi save nahi hota.");
      }}
    >
      {toast.node}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card px-4 py-3 shadow-card sm:px-5">
        <span className="font-bold">{x ? "Record edit karein" : "Naya register entry"}</span>
        <span className="text-sm text-muted-foreground">
          Sr. No. <b className="text-lg text-safety-red tabular-nums">{srNo}</b>
        </span>
      </div>

      {/* 1–3 */}
      <Box n="1" title="Receipt">
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Date of receipt"><Input type="date" name="receipt_date" defaultValue={x ? dateInput(x.receiptDate) : today} /></Field>
          <Field label="Received From" hint="Jis client se cylinder liya">
            <Input name="received_from" list="rr-clients" placeholder="Client ka naam" defaultValue={x?.receivedFrom} />
          </Field>
          <Field label="Contact Person" hint="Kiske presence / through liya">
            <Input name="contact_person" defaultValue={x?.contactPerson} />
          </Field>
        </div>
        <datalist id="rr-clients">{CLIENTS.map(([c]) => <option key={c} value={c} />)}</datalist>
      </Box>

      {/* 4, 4.1, 4.2, 5 */}
      <Box n="2" title="Cylinders received" hint="Har type ki alag line. Capacity unit ke saath, number NOS me.">
        <div className="flex flex-col gap-3">
          {lines.map((l, i) => (
            <div key={i} className="grid grid-cols-2 gap-2 rounded-lg border bg-muted/40 p-3 sm:grid-cols-[1.4fr_1fr_0.8fr_0.8fr_1.2fr_auto] sm:items-end">
              <Field label="Type of cylinder" className="col-span-2 sm:col-span-1">
                {l.custom ? (
                  <div className="flex gap-1">
                    <Input name={`l${i}_type`} value={l.type} onChange={(e) => setLine(i, { type: e.target.value })} placeholder="Type likhiye" autoFocus={!x} />
                    <button type="button" onClick={() => setLine(i, { custom: false, type: "" })} className="shrink-0 rounded-md px-2 text-xs text-muted-foreground hover:bg-accent" title="List se chunein">
                      List
                    </button>
                  </div>
                ) : (
                  <Select name={`l${i}_type`} value={l.type} onChange={(e) => (e.target.value === OTHER ? setLine(i, { custom: true, type: "" }) : setLine(i, { type: e.target.value }))}>
                    <option value="">Chuniye</option>
                    {EXT_TYPES.map((t) => <option key={t}>{t}</option>)}
                    <option value={OTHER}>+ Naya type (khud likhein)</option>
                  </Select>
                )}
              </Field>
              <Field label="Capacity">
                <Input name={`l${i}_capacity`} type="number" min={0} step="0.5" inputMode="decimal" value={l.capacity} onChange={(e) => setLine(i, { capacity: e.target.value })} placeholder="6" />
              </Field>
              <Field label="Unit">
                <Select name={`l${i}_unit`} value={l.unit} onChange={(e) => setLine(i, { unit: e.target.value })}>
                  {CAP_UNITS.map((u) => <option key={u}>{u}</option>)}
                </Select>
              </Field>
              <Field label="No. (NOS)">
                <Input name={`l${i}_nos`} type="number" min={1} max={MAX_CYL} inputMode="numeric" value={l.nos || ""} onChange={(e) => setLine(i, { nos: Number(e.target.value) || 0 })} />
              </Field>
              <Field label="Condition (received)">
                <Select name={`l${i}_condition`} value={l.condition} onChange={(e) => setLine(i, { condition: e.target.value })} className={cn(l.condition !== "Ok" && "border-danger text-danger")}>
                  {RECEIVED_CONDITIONS.map((c) => <option key={c}>{c}</option>)}
                </Select>
              </Field>
              <button
                type="button"
                onClick={() => setLines((ls) => (ls.length > 1 ? ls.filter((_, k) => k !== i) : ls))}
                disabled={lines.length === 1}
                className="col-span-2 flex h-10 items-center justify-center gap-1 rounded-md text-sm text-muted-foreground hover:bg-accent hover:text-danger disabled:opacity-30 sm:col-span-1 sm:w-10"
                aria-label="Row delete karein" title="Row delete karein"
              >
                <Trash2 className="size-4" /> <span className="sm:hidden">Row delete</span>
              </button>
            </div>
          ))}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setLines((ls) => [...ls, blankLine()])}>
              <Plus /> Nayi row jodein
            </Button>
            <span className="text-sm">
              Total cylinders: <b className="text-lg tabular-nums text-brand-text">{total}</b> NOS
            </span>
          </div>
        </div>
      </Box>

      {/* 6 */}
      <Box n="3" title="Cylinder brought by">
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
            <Field label="Name of person (our team)" className="sm:w-64">
              <Input name="brought_by_name" placeholder="Naam likhiye" defaultValue={x?.broughtBy.name ?? ""} />
            </Field>
          )}
        </div>
      </Box>

      {/* 7, 8, 11, then 9, 10, 12 per cylinder */}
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
          <Field label="Name of technician">
            <Input name="technician" placeholder="Technician ka naam likhiye" defaultValue={x?.technician ?? ""} />
          </Field>
        </div>

        {lines.map((l, i) =>
          l.cyl.length === 0 ? null : (
            <div key={i} className="overflow-hidden rounded-lg border">
              <div className="flex flex-wrap items-center justify-between gap-2 bg-muted px-3 py-2">
                <p className="font-bold">
                  {l.type || "Type chuniye"} {l.capacity && `· ${l.capacity} ${l.unit === "kg" ? "kg" : "L"}`} <span className="font-normal text-muted-foreground">· {l.cyl.length} NOS</span>
                </p>
                <div className="flex flex-wrap gap-1.5">
                  <AddOption label="Naya accessory" onAdd={(v) => setLines((ls) => ls.map((q, k) => (k === i && !q.extraAcc.includes(v) ? { ...q, extraAcc: [...q.extraAcc, v] } : q)))} />
                  <AddOption label="Naya work" onAdd={(v) => setLines((ls) => ls.map((q, k) => (k === i && !q.extraWork.includes(v) ? { ...q, extraWork: [...q.extraWork, v] } : q)))} />
                </div>
              </div>
              {l.cyl.length > 1 && (
                <div className="flex flex-col gap-2 border-b bg-brand-soft/40 px-3 py-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Shortcut — sab {l.cyl.length} cylinders par ek saath lagao</p>
                  <div className="flex flex-col gap-2 lg:flex-row lg:gap-6">
                    <MultiChips name={`l${i}_all_acc`} size="sm" options={[...ACCESSORIES, ...l.extraAcc]} value={commonOf(l.cyl.map((c) => c.accessories))} onChange={(v) => setAll(i, { accessories: v as Accessory[] })} />
                    <MultiChips name={`l${i}_all_work`} size="sm" options={[...WORKS, ...l.extraWork]} value={commonOf(l.cyl.map((c) => c.work))} onChange={(v) => setAll(i, { work: v as Work[] })} />
                  </div>
                </div>
              )}
              <ul className="divide-y">
                {l.cyl.map((c, j) => (
                  <li key={j} className="grid gap-2 px-3 py-3 lg:grid-cols-[4rem_1fr_1.3fr_10rem] lg:items-center">
                    <span className="text-sm font-semibold text-muted-foreground">#{j + 1}</span>
                    <div>
                      <p className="mb-1 text-xs font-semibold text-muted-foreground lg:hidden">Accessories used</p>
                      <MultiChips name={`l${i}_c${j}_acc`} size="sm" options={[...ACCESSORIES, ...l.extraAcc]} value={c.accessories} onChange={(v) => setCyl(i, j, { accessories: v as Accessory[] })} />
                    </div>
                    <div>
                      <p className="mb-1 text-xs font-semibold text-muted-foreground lg:hidden">Work performed</p>
                      <MultiChips name={`l${i}_c${j}_work`} size="sm" options={[...WORKS, ...l.extraWork]} value={c.work} onChange={(v) => setCyl(i, j, { work: v as Work[] })} />
                    </div>
                    <div>
                      <p className="mb-1 text-xs font-semibold text-muted-foreground lg:hidden">Final condition</p>
                      <Select
                        name={`l${i}_c${j}_final`}
                        value={c.final}
                        onChange={(e) => setCyl(i, j, { final: e.target.value as FinalCondition })}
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

      {/* 13–16 */}
      <Box n="5" title="Dispatch & handover" hint="Cylinder client ko wapas dete waqt bhariye — abhi khaali chhod sakte hain.">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Dispatch Date"><Input type="date" name="dispatch_date" defaultValue={dateInput(x?.dispatchDate)} /></Field>
          <Field label="Client Representative" hint="Order kisko handover kiya"><Input name="client_rep" defaultValue={x?.clientRep ?? ""} /></Field>
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-semibold">Condition during handover</span>
          <ChoiceChips name="handover_condition" options={HANDOVER_CONDITIONS} otherName="handover_other" defaultValue={x?.handoverCondition ?? undefined} otherDefault={x?.handoverOther ?? undefined} />
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-semibold">Delivery status</span>
          <ChoiceChips name="delivery_status" options={DELIVERY_STATUSES} defaultValue={x?.deliveryStatus ?? "Pending"} />
        </div>
      </Box>

      <Box n="6" title="Aur jaankari" hint="Register me koi aur cheez likhni ho toh apni row bana lijiye.">
        <ExtraRows name="extra" title="Apni rows" />
      </Box>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        {x ? (
          <>
            <Button type="submit">Update record</Button>
            <LinkButton href={`${RECORD_BASE}/records/${x.id}`} variant="outline">Cancel</LinkButton>
            <DeleteButton what={`Sr. No. ${x.srNo}`} />
          </>
        ) : (
          <Button type="submit"><Plus /> Add record</Button>
        )}
        <ReadOnlyNote>Demo interface — save ka kaam agle step me judega. Baad me isi record me refilling / dispatch bhar sakenge.</ReadOnlyNote>
      </div>
    </form>
  );
}

/** values ticked on every cylinder (for the "sab par" shortcut row) */
function commonOf(lists: string[][]) {
  if (lists.length === 0) return [];
  return lists[0].filter((v) => lists.every((l) => l.includes(v)));
}
