"use client";

import { Trash2 } from "lucide-react";
import { Field, Input, Select } from "@/components/ui/input";
import { BRANDS, CAP_UNITS, EXT_TYPES, RECEIVED_CONDITIONS, type RecordLine } from "@/lib/refill-record/data";
import { cn } from "@/lib/utils";

export const MAX_CYL = 50;
const OTHER = "__other";

/** One editable cylinder row: Type · Brand · Capacity · Unit · NOS · Condition */
export type EditLine = { k: number; type: string; custom: boolean; brand: string; capacity: string; unit: string; nos: number; condition: string };

export const blankLine = (k: number): EditLine => ({ k, type: "", custom: false, brand: "", capacity: "", unit: "kg", nos: 1, condition: "Ok" });

export function toEditLine(l: RecordLine, k: number, nos = l.nos): EditLine {
  return { k, type: l.type, custom: !(EXT_TYPES as readonly string[]).includes(l.type), brand: l.brand, capacity: String(l.capacity), unit: l.unit, nos, condition: l.condition };
}

export function BrandList() {
  return <datalist id="rr-brands">{BRANDS.map((b) => <option key={b} value={b} />)}</datalist>;
}

export function LineRow({
  l,
  i,
  onChange,
  onDelete,
  canDelete,
  conditionLabel = "Condition",
}: {
  l: EditLine;
  i: number;
  onChange: (patch: Partial<EditLine>) => void;
  onDelete: () => void;
  canDelete: boolean;
  conditionLabel?: string;
}) {
  return (
    <div className="grid grid-cols-2 gap-2 rounded-lg border bg-muted/40 p-3 lg:grid-cols-[1.3fr_1.2fr_0.8fr_0.8fr_0.7fr_1.1fr_auto] lg:items-end">
      <Field label="Type of cylinder" className="col-span-2 sm:col-span-1">
        {l.custom ? (
          <div className="flex gap-1">
            <Input name={`l${i}_type`} value={l.type} onChange={(e) => onChange({ type: e.target.value })} placeholder="Type likhiye" />
            <button type="button" onClick={() => onChange({ custom: false, type: "" })} className="shrink-0 rounded-md px-2 text-xs text-muted-foreground hover:bg-accent" title="List se chunein">
              List
            </button>
          </div>
        ) : (
          <Select name={`l${i}_type`} value={l.type} onChange={(e) => (e.target.value === OTHER ? onChange({ custom: true, type: "" }) : onChange({ type: e.target.value }))}>
            <option value="">Chuniye</option>
            {EXT_TYPES.map((t) => <option key={t}>{t}</option>)}
            <option value={OTHER}>+ Naya type (khud likhein)</option>
          </Select>
        )}
      </Field>
      <Field label="Brand" className="col-span-2 sm:col-span-1">
        <Input name={`l${i}_brand`} list="rr-brands" value={l.brand} onChange={(e) => onChange({ brand: e.target.value })} placeholder="Brand likhiye" />
      </Field>
      <Field label="Capacity">
        <Input name={`l${i}_capacity`} type="number" min={0} step="0.5" inputMode="decimal" value={l.capacity} onChange={(e) => onChange({ capacity: e.target.value })} placeholder="6" />
      </Field>
      <Field label="Unit">
        <Select name={`l${i}_unit`} value={l.unit} onChange={(e) => onChange({ unit: e.target.value })}>
          {CAP_UNITS.map((u) => <option key={u}>{u}</option>)}
        </Select>
      </Field>
      <Field label="NOS">
        <Input name={`l${i}_nos`} type="number" min={1} max={MAX_CYL} inputMode="numeric" value={l.nos || ""} onChange={(e) => onChange({ nos: Math.min(MAX_CYL, Math.max(0, Number(e.target.value) || 0)) })} />
      </Field>
      <Field label={conditionLabel}>
        <Select name={`l${i}_condition`} value={l.condition} onChange={(e) => onChange({ condition: e.target.value })} className={cn(l.condition !== "Ok" && "border-danger text-danger")}>
          {RECEIVED_CONDITIONS.map((c) => <option key={c}>{c}</option>)}
        </Select>
      </Field>
      <button
        type="button"
        onClick={onDelete}
        disabled={!canDelete}
        className="col-span-2 flex h-10 items-center justify-center gap-1 rounded-md text-sm text-muted-foreground hover:bg-danger-bg hover:text-danger disabled:opacity-30 lg:col-span-1 lg:w-10"
        aria-label={`Row ${i + 1} delete`}
        title="Row delete"
      >
        <Trash2 className="size-4" /> <span className="lg:hidden">Row delete</span>
      </button>
    </div>
  );
}
