"use client";

import { useState } from "react";
import { Check, CheckCheck, Send } from "lucide-react";
import { useToast } from "@/components/crud";
import { Button } from "@/components/ui/button";
import { Field, Textarea } from "@/components/ui/input";
import { ChoiceChips } from "@/components/refilling/choice-chips";
import { HANDOVER_CONDITIONS, fmtCap, type HandoverCondition, type RecordLine } from "@/lib/refill-record/data";
import { cn } from "@/lib/utils";

type Mode = "pickup" | "delivery";

/**
 * Field checklist (phone). Everything is read-only except the ticks.
 * pickup: one tick per required cylinder; delivery: one tick per picked cylinder + handover condition.
 */
export function TickChecklist({
  mode,
  lines,
  done,
  doneLabel,
  extraChecks,
  handover,
  locked,
}: {
  mode: Mode;
  lines: RecordLine[];
  done: boolean;
  doneLabel?: string;
  extraChecks: string[];
  handover?: { condition: HandoverCondition | null; other: string | null };
  locked?: string;
}) {
  const count = (l: RecordLine) => (mode === "pickup" ? l.nos : l.picked);
  const already = (l: RecordLine) => (mode === "pickup" ? l.picked : l.handed);
  const [ticks, setTicks] = useState<boolean[][]>(() => lines.map((l) => Array.from({ length: count(l) }, (_, j) => done && j < already(l))));
  const [checks, setChecks] = useState<boolean[]>(() => extraChecks.map(() => done));
  const toast = useToast();
  const readOnly = done || !!locked;

  const need = lines.reduce((s, l) => s + count(l), 0);
  const got = ticks.reduce((s, t) => s + t.filter(Boolean).length, 0);
  const flip = (i: number, j: number) => !readOnly && setTicks((ts) => ts.map((t, a) => (a !== i ? t : t.map((v, b) => (b === j ? !v : v)))));
  const all = (i: number) => !readOnly && setTicks((ts) => ts.map((t, a) => (a !== i ? t : t.map(() => true))));

  return (
    <div className="flex flex-col gap-3">
      {toast.node}
      {locked && <p className="rounded-md bg-muted px-3 py-2 text-sm text-muted-foreground">{locked}</p>}
      {done && doneLabel && (
        <p className="flex items-center gap-2 rounded-md bg-success-bg px-3 py-2 text-sm font-semibold text-success">
          <CheckCheck className="size-4" /> {doneLabel}
        </p>
      )}

      <ul className="flex flex-col gap-3">
        {lines.map((l, i) => {
          const n = ticks[i].filter(Boolean).length;
          const short = n < count(l);
          return (
            <li key={i} className="overflow-hidden rounded-lg border">
              <div className="flex flex-wrap items-start justify-between gap-2 bg-muted px-3 py-2">
                <div>
                  <p className="font-bold">
                    {l.type} · {fmtCap(l)} <span className="font-normal text-muted-foreground">· {l.brand || "brand —"}</span>
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {mode === "pickup" ? "Lene hain" : "Dene hain"}: <b className="text-foreground">{count(l)} NOS</b> · Condition: <span className={cn(l.condition !== "Ok" && "font-semibold text-danger")}>{l.condition}</span>
                    {mode === "delivery" && l.cylinders.some((c) => c.final === "Repair needed") && <span className="ml-1 font-semibold text-danger">· {l.cylinders.filter((c) => c.final === "Repair needed").length} repair needed</span>}
                  </p>
                </div>
                <span className={cn("rounded-full px-2 py-0.5 text-xs font-bold tabular-nums", !short ? "bg-success-bg text-success" : n === 0 ? "bg-muted-foreground/10 text-muted-foreground" : "bg-danger-bg text-danger")}>
                  {n} / {count(l)}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2 px-3 py-3">
                {ticks[i].map((v, j) => (
                  <button
                    key={j}
                    type="button"
                    onClick={() => flip(i, j)}
                    disabled={readOnly}
                    aria-pressed={v}
                    aria-label={`${l.type} cylinder ${j + 1}`}
                    className={cn(
                      "flex size-11 items-center justify-center rounded-lg border-2 text-sm font-bold tabular-nums transition-colors",
                      v ? "border-success bg-success text-white" : "border-dashed bg-card text-muted-foreground hover:border-brand",
                      readOnly && "cursor-default",
                    )}
                  >
                    {v ? <Check className="size-5" /> : j + 1}
                  </button>
                ))}
                {!readOnly && count(l) > 1 && (
                  <Button type="button" variant="ghost" size="sm" onClick={() => all(i)} className="text-brand-text">
                    <CheckCheck /> Sab {mode === "pickup" ? "mile" : "diye"}
                  </Button>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      {extraChecks.length > 0 && (
        <div className="flex flex-col gap-2 rounded-lg border p-3">
          {extraChecks.map((c, k) => (
            <label key={c} className="flex min-h-9 cursor-pointer items-center gap-3 text-sm">
              <input type="checkbox" checked={checks[k]} disabled={readOnly} onChange={() => setChecks((cs) => cs.map((v, a) => (a === k ? !v : v)))} className="size-5 accent-[var(--brand)]" />
              {c}
            </label>
          ))}
        </div>
      )}

      {mode === "delivery" && (
        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-semibold">Cylinder ki condition (dispatch / handover ke waqt)</span>
          {readOnly ? (
            <p className="text-sm">{handover?.condition ? `${handover.condition}${handover.other ? ` — ${handover.other}` : ""}` : "—"}</p>
          ) : (
            <ChoiceChips name="handover_condition" options={HANDOVER_CONDITIONS} otherName="handover_other" />
          )}
        </div>
      )}

      {!readOnly && <Field label={mode === "pickup" ? "Remark (Sales ke liye)" : "Remark"}><Textarea name="remark" placeholder="Optional — jaise: ek cylinder client ke paas nahi mila" /></Field>}

      <div className={cn("flex flex-col gap-2 rounded-lg px-3 py-3 sm:flex-row sm:items-center sm:justify-between", got === need ? "bg-success-bg" : "bg-warning-bg")}>
        <p className="text-sm font-semibold">
          {mode === "pickup" ? "Mile" : "Diye"}: <span className="tabular-nums">{got} / {need}</span>
          {got < need && <span className="ml-1 text-danger">· {need - got} kam — Sales / manager ko dikhega</span>}
        </p>
        {!readOnly && (
          <Button type="button" onClick={() => toast.show(mode === "pickup" ? "Demo — asli app me ye report Sales ke paas chali jayegi." : "Demo — asli app me service manager ko dikhega, wo status Delivered karega.")}>
            <Send /> {mode === "pickup" ? "Pickup complete — Sales ko bhejo" : "Delivery checklist complete"}
          </Button>
        )}
      </div>
    </div>
  );
}
