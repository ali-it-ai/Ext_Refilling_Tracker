"use client";

import { useState } from "react";
import { Plus, Send } from "lucide-react";
import { DeleteButton, ExtraRows, useToast } from "@/components/crud";
import { ReadOnlyNote } from "@/components/page";
import { Button, LinkButton } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/input";
import { CLIENTS, type RefillRecord } from "@/lib/refill-record/data";
import { RECORD_BASE } from "@/lib/refill-record/tabs";
import { dateInput } from "@/lib/format";
import { cn } from "@/lib/utils";
import { BrandList, LineRow, blankLine, toEditLine, type EditLine } from "./line-row";
import { Box } from "./ui";

/** PICKUP part 1 — Sales fills the requirement. The pickup person only sees it (read-only) as a checklist. */
export function RequirementForm({ srNo, today, me, initial }: { srNo: number; today: string; me: string; initial?: RefillRecord }) {
  const x = initial;
  const [lines, setLines] = useState<EditLine[]>(() => (x ? x.lines.map((l, k) => toEditLine(l, k)) : [blankLine(0)]));
  const [seq, setSeq] = useState<number>(x ? x.lines.length : 1);
  const [brought, setBrought] = useState<"team" | "client">(x?.broughtBy.by ?? "team");
  const toast = useToast();
  const total = lines.reduce((s, l) => s + (l.nos || 0), 0);

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        toast.show(x ? "Demo — update abhi save nahi hota." : "Demo — requirement abhi save nahi hoti. Asli app me pickup person ke phone par checklist chali jayegi.");
      }}
    >
      {toast.node}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card px-4 py-3 shadow-card sm:px-5">
        <span className="font-bold">{x ? "Requirement edit karein" : "Nayi requirement (Sales)"}</span>
        <span className="text-sm text-muted-foreground">
          Sr. No. <b className="text-lg text-safety-red tabular-nums">{srNo}</b>
        </span>
      </div>

      <Box n="1" title="Client details" role="sales" hint="Sales department se — pickup person ise sirf dekh sakega.">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="Requirement date"><Input type="date" name="req_date" defaultValue={x ? dateInput(x.reqDate) : today} /></Field>
          <Field label="Sales person"><Input name="sales_by" defaultValue={x?.salesBy ?? me} /></Field>
          <Field label="Client name"><Input name="received_from" list="rr-clients" placeholder="Client ka naam" defaultValue={x?.receivedFrom} /></Field>
          <Field label="Address" className="sm:col-span-2 lg:col-span-3"><Input name="address" placeholder="Poora address" defaultValue={x?.address} /></Field>
          <Field label="Contact person"><Input name="contact_person" defaultValue={x?.contactPerson} /></Field>
          <Field label="Contact number"><Input name="phone" inputMode="tel" placeholder="98xxxxxxxx" defaultValue={x?.phone} /></Field>
        </div>
        <datalist id="rr-clients">{CLIENTS.map(([c]) => <option key={c} value={c} />)}</datalist>
      </Box>

      <Box n="2" title="Extinguisher requirement" role="sales" hint="Kaun se cylinder lene hain — type, brand, capacity, NOS, aur client ke hisaab se condition. Har type ki alag row.">
        <BrandList />
        <div className="flex flex-col gap-3">
          {lines.map((l, i) => (
            <LineRow
              key={l.k}
              l={l}
              i={i}
              conditionLabel="Condition (client ke hisaab se)"
              onChange={(patch) => setLines((ls) => ls.map((q) => (q.k === l.k ? { ...q, ...patch } : q)))}
              onDelete={() => setLines((ls) => ls.filter((q) => q.k !== l.k))}
              canDelete={lines.length > 1}
            />
          ))}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setLines((ls) => [...ls, blankLine(seq)]);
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

      <Box n="3" title="Pickup kaun karega" role="sales">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex gap-1.5" role="radiogroup">
            {(
              [
                ["team", "Our team"],
                ["client", "Client office me dega"],
              ] as const
            ).map(([v, label]) => (
              <label key={v} className={cn("inline-flex min-h-10 cursor-pointer items-center rounded-full border px-4 text-sm font-medium", brought === v ? "border-brand bg-brand text-white" : "bg-card hover:bg-accent")}>
                <input type="radio" name="brought_by" value={v} checked={brought === v} onChange={() => setBrought(v)} className="sr-only" />
                {label}
              </label>
            ))}
          </div>
          {brought === "team" && (
            <Field label="Pickup person ka naam" className="sm:w-64">
              <Input name="brought_by_name" placeholder="Naam likhiye" defaultValue={x?.broughtBy.name ?? ""} />
            </Field>
          )}
        </div>
        <Field label="Pickup person ke liye note"><Textarea name="sales_note" placeholder="Jaise: gate pass security se lena" defaultValue={x?.salesNote ?? ""} /></Field>
        <ExtraRows name="extra" title="Apni rows" />
      </Box>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        {x ? (
          <>
            <Button type="submit">Update requirement</Button>
            <LinkButton href={`${RECORD_BASE}/pickup/${x.id}`} variant="outline">Cancel</LinkButton>
            <DeleteButton what={`Sr. No. ${x.srNo}`} />
          </>
        ) : (
          <Button type="submit"><Send /> Add &amp; pickup ko bhejo</Button>
        )}
        <ReadOnlyNote>Save hone par ye checklist pickup person ke phone par chali jayegi. Pickup ke baad Sales ise edit nahi kar sakega.</ReadOnlyNote>
      </div>
    </form>
  );
}
