"use client";

import { useState } from "react";
import { Check, CheckCheck, MapPin, Phone, UserRound } from "lucide-react";
import { useToast } from "@/components/crud";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type FieldLine = { label: string; brand: string; nos: number; condition: string; ticked: number };
export type FieldJob = {
  id: string;
  srNo: number;
  client: string;
  address: string;
  contact: string;
  phone: string;
  person: string;
  note: string | null;
  lines: FieldLine[];
  done: boolean;
  doneAt: string | null;
};

/**
 * One pickup / delivery job on the field person's phone.
 * No add / edit / delete — only ticks (item picked / delivered) and the condition while picking / handing over.
 */
export function FieldJobCard({ job, kind, conditions, locked }: { job: FieldJob; kind: "pickup" | "delivery"; conditions: readonly string[]; locked?: string }) {
  const [ticks, setTicks] = useState<boolean[][]>(() => job.lines.map((l) => Array.from({ length: l.nos }, (_, j) => job.done && j < l.ticked)));
  const [cond, setCond] = useState<string[]>(() => job.lines.map((l) => l.condition));
  const [done, setDone] = useState(job.done);
  const toast = useToast();
  const ro = done || !!locked;
  const need = job.lines.reduce((s, l) => s + l.nos, 0);
  const got = ticks.reduce((s, t) => s + t.filter(Boolean).length, 0);
  const word = kind === "pickup" ? "pick" : "deliver";

  return (
    <li className={cn("overflow-hidden rounded-xl border bg-card shadow-card", done && "border-success/50")}>
      {toast.node}
      <div className="flex flex-wrap items-start justify-between gap-2 border-b px-4 py-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-muted-foreground">Sr. No. {job.srNo}</p>
          <p className="text-base font-bold">{job.client}</p>
        </div>
        <span className={cn("rounded-full px-2.5 py-1 text-xs font-bold", done ? "bg-success-bg text-success" : "bg-warning-bg text-warning")}>
          {done ? (kind === "pickup" ? "Picked" : "Delivered") : "Pending"}
        </span>
      </div>

      <div className="flex flex-col gap-1.5 px-4 py-3 text-sm">
        <a href={`https://maps.google.com/?q=${encodeURIComponent(job.address)}`} target="_blank" rel="noreferrer" className="flex items-start gap-2 hover:text-brand-text">
          <MapPin className="mt-0.5 size-4 shrink-0 text-brand-text" /> {job.address}
        </a>
        <a href={`tel:${job.phone}`} className="flex items-center gap-2 hover:text-brand-text">
          <Phone className="size-4 shrink-0 text-brand-text" /> {job.contact} · <span className="underline">{job.phone}</span>
        </a>
        <p className="flex items-center gap-2">
          <UserRound className="size-4 shrink-0 text-brand-text" /> {kind === "pickup" ? "Pickup" : "Delivery"} by: <b>{job.person}</b>
        </p>
        {job.note && <p className="rounded-md bg-muted px-2 py-1 text-xs">Note: {job.note}</p>}
      </div>

      <ul className="divide-y border-t">
        {job.lines.map((l, i) => {
          const n = ticks[i].filter(Boolean).length;
          return (
            <li key={i} className="flex flex-col gap-2 px-4 py-3">
              <div className="flex items-start justify-between gap-2">
                <p className="font-semibold">
                  {l.label} <span className="font-normal text-muted-foreground">· {l.brand}</span>
                </p>
                <span className={cn("shrink-0 rounded-full px-2 py-0.5 text-xs font-bold tabular-nums", n === l.nos ? "bg-success-bg text-success" : "bg-muted text-muted-foreground")}>
                  {n} / {l.nos}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {ticks[i].map((v, j) => (
                  <button
                    key={j}
                    type="button"
                    disabled={ro}
                    aria-pressed={v}
                    aria-label={`${l.label} cylinder ${j + 1}`}
                    onClick={() => setTicks((ts) => ts.map((t, a) => (a !== i ? t : t.map((x, b) => (b === j ? !x : x)))))}
                    className={cn(
                      "flex size-10 items-center justify-center rounded-lg border-2 text-sm font-bold tabular-nums",
                      v ? "border-success bg-success text-white" : "border-dashed text-muted-foreground hover:border-brand",
                      ro && "cursor-default",
                    )}
                  >
                    {v ? <Check className="size-5" /> : j + 1}
                  </button>
                ))}
                {!ro && l.nos > 1 && (
                  <button type="button" onClick={() => setTicks((ts) => ts.map((t, a) => (a !== i ? t : t.map(() => true))))} className="inline-flex items-center gap-1 px-2 text-sm font-semibold text-brand-text">
                    <CheckCheck className="size-4" /> Sab
                  </button>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-semibold text-muted-foreground">Condition {kind === "pickup" ? "(picking ke waqt)" : "(handover ke waqt)"}:</span>
                {conditions.map((c) => (
                  <button
                    key={c}
                    type="button"
                    disabled={ro}
                    aria-pressed={cond[i] === c}
                    onClick={() => setCond((cs) => cs.map((x, a) => (a === i ? c : x)))}
                    className={cn(
                      "min-h-8 rounded-full border px-3 text-xs font-medium",
                      cond[i] === c ? (c === "Ok" || c === "Good" ? "border-success bg-success-bg text-success" : "border-danger bg-danger-bg text-danger") : "bg-card",
                      ro && "cursor-default",
                    )}
                  >
                    {cond[i] === c && <Check className="mr-0.5 inline size-3" />}
                    {c}
                  </button>
                ))}
              </div>
            </li>
          );
        })}
      </ul>

      <div className={cn("flex flex-col gap-2 border-t px-4 py-3 sm:flex-row sm:items-center sm:justify-between", done ? "bg-success-bg" : got === need ? "bg-success-bg/60" : "bg-muted/50")}>
        <p className="text-sm font-semibold">
          {done ? (
            <span className="flex items-center gap-1.5 text-success"><CheckCheck className="size-4" /> {kind === "pickup" ? "Pickup" : "Delivery"} ho gaya{job.doneAt ? ` · ${job.doneAt}` : ""} — register me update</span>
          ) : locked ? (
            <span className="text-muted-foreground">{locked}</span>
          ) : (
            <>Tick: <span className="tabular-nums">{got} / {need}</span>{got < need && <span className="ml-1 text-danger">· {need - got} baaki</span>}</>
          )}
        </p>
        {!ro && (
          <Button
            type="button"
            disabled={got === 0}
            onClick={() => {
              setDone(true);
              toast.show(kind === "pickup" ? "Service manager ke register me update ho gaya — picked." : "Service manager ke register me update ho gaya — Delivered.");
            }}
          >
            <CheckCheck /> {got < need ? `${got} item ${word} — submit` : kind === "pickup" ? "Sab pick ho gaya" : "Sab deliver ho gaya"}
          </Button>
        )}
      </div>
    </li>
  );
}
