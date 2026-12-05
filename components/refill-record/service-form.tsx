"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { AddOption, ExtraRows, useToast } from "@/components/crud";
import { ReadOnlyNote } from "@/components/page";
import { Button, LinkButton } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/input";
import { ACCESSORIES, FINAL_CONDITIONS, POWDER_UNITS, WORKS, type Accessory, type CylinderService, type FinalCondition, type RefillRecord, type Work } from "@/lib/refill-record/data";
import { RECORD_BASE } from "@/lib/refill-record/tabs";
import { dateInput } from "@/lib/format";
import { cn } from "@/lib/utils";
import { BrandList, LineRow, blankLine, toEditLine, type EditLine } from "./line-row";
import { MultiChips } from "./multi-chips";
import { Box } from "./ui";

type Line = EditLine & { cyl: CylinderService[]; extraAcc: string[]; extraWork: string[] };

const blankCyl = (): CylinderService => ({ accessories: [], work: [], final: "Ok" });
const fit = (cyl: CylinderService[], n: number) => Array.from({ length: n }, (_, j) => cyl[j] ?? blankCyl());

/** SERVICE — service manager. Everything is editable here, including the cylinders that came from pickup. */
export function ServiceForm({ x, today }: { x: RefillRecord; today: string }) {
  const [lines, setLines] = useState<Line[]>(() =>
    x.lines.map((l, k) => ({ ...toEditLine(l, k, l.picked), cyl: fit(x.refillingDate ? l.cylinders.map((c) => ({ ...c, accessories: [...c.accessories], work: [...c.work] })) : [], l.picked), extraAcc: [], extraWork: [] })),
  );
  const [seq, setSeq] = useState<number>(x.lines.length);
  const toast = useToast();
  const total = lines.reduce((s, l) => s + (l.nos || 0), 0);
  const editing = !!x.refillingDate;

  const setLine = (k: number, patch: Partial<Line>) =>
    setLines((ls) => ls.map((l) => (l.k !== k ? l : { ...l, ...patch, cyl: patch.nos !== undefined ? fit(l.cyl, patch.nos) : l.cyl })));
  const setCyl = (k: number, j: number, patch: Partial<CylinderService>) =>
    setLines((ls) => ls.map((l) => (l.k !== k ? l : { ...l, cyl: l.cyl.map((c, m) => (m === j ? { ...c, ...patch } : c)) })));
  const setAll = (k: number, patch: Partial<CylinderService>) => setLines((ls) => ls.map((l) => (l.k !== k ? l : { ...l, cyl: l.cyl.map((c) => ({ ...c, ...patch })) })));
  const addTo = (k: number, key: "extraAcc" | "extraWork", v: string) => setLines((ls) => ls.map((l) => (l.k === k && !l[key].includes(v) ? { ...l, [key]: [...l[key], v] } : l)));

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        toast.show("Demo — service abhi save nahi hoti. Asli app me record Delivery → Dispatch pending me chala jayega.");
      }}
    >
      {toast.node}
      <BrandList />

      <Box n="1" title="Cylinders (pickup se aaye)" role="manager" hint="Pickup ke tick se bhara hai. Service manager yahan sab badal sakta hai — row jodein, hatayein, NOS / brand / condition sudharein.">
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
              Total: <b className="text-lg tabular-nums text-brand-text">{total}</b> NOS
            </span>
          </div>
        </div>
      </Box>

      <Box n="2" title="Refilling / service" role="manager" hint="Accessories aur Work har cylinder ke liye alag — ek cylinder me kai chun sakte hain.">
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Refilling date"><Input type="date" name="refilling_date" defaultValue={x.refillingDate ? dateInput(x.refillingDate) : today} /></Field>
          <Field label="Total powder used">
            <div className="flex gap-2">
              <Input name="powder_qty" type="number" min={0} step="0.1" inputMode="decimal" placeholder="0" defaultValue={x.powderUsed?.qty} />
              <Select name="powder_unit" defaultValue={x.powderUsed?.unit ?? "kg"} className="w-24 shrink-0" aria-label="Powder unit">
                {POWDER_UNITS.map((u) => <option key={u}>{u}</option>)}
              </Select>
            </div>
          </Field>
          <Field label="Name of technician"><Input name="technician" placeholder="Technician ka naam likhiye" defaultValue={x.technician ?? ""} /></Field>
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
        <ExtraRows name="extra" title="Apni rows" hint="Service ki koi aur jaankari — jaise hydro test date, seal no." />
      </Box>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <Button type="submit">{editing ? "Update service" : "Save service"}</Button>
        <LinkButton href={`${RECORD_BASE}/service`} variant="outline">Cancel</LinkButton>
        <ReadOnlyNote>Save ke baad record Delivery tab me “Dispatch pending” me dikhega.</ReadOnlyNote>
      </div>
    </form>
  );
}

/** values ticked on every cylinder (for the "sab par" shortcut row) */
function commonOf(lists: string[][]) {
  if (lists.length === 0) return [];
  return lists[0].filter((v) => lists.every((l) => l.includes(v)));
}
