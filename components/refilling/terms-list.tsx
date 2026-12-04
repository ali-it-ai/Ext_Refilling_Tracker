"use client";

import { useState } from "react";
import { Check, Pencil, Plus, Trash2, X } from "lucide-react";
import { ConfirmDialog } from "@/components/crud";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox, Field, Input, Select, Textarea } from "@/components/ui/input";
import type { Term } from "@/lib/refilling/data";

const APPLIES = { both: "Challan + Invoice", challan: "Challan", invoice: "Invoice" } as const;
type Draft = { id: string | null; title: string; text: string; appliesTo: Term["appliesTo"]; isDefault: boolean };

/** T&C clauses with Add · Edit · Update · Delete (local state in the demo). */
export function TermsList({ terms, today }: { terms: (Term & { updated: string })[]; today: string }) {
  const [rows, setRows] = useState(terms);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [del, setDel] = useState<Term | null>(null);

  const save = () => {
    if (!draft || !draft.title.trim()) return;
    if (draft.id === null) {
      setRows((r) => [...r, { id: `new-${r.length}`, title: draft.title, text: draft.text, appliesTo: draft.appliesTo, isDefault: draft.isDefault, updatedAt: today, updated: today }]);
    } else {
      setRows((r) => r.map((t) => (t.id === draft.id ? { ...t, ...draft, id: t.id, updated: today } : t)));
    }
    setDraft(null);
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex justify-end">
        <Button size="sm" onClick={() => setDraft({ id: null, title: "", text: "", appliesTo: "both", isDefault: false })}>
          <Plus /> Add clause
        </Button>
      </div>

      {draft && (
        <div className="flex flex-col gap-3 rounded-xl border border-brand/40 bg-card p-4 shadow-card">
          <p className="font-bold">{draft.id === null ? "Naya clause" : "Clause edit karein"}</p>
          <div className="grid gap-3 sm:grid-cols-[2fr_1fr]">
            <Field label="Title"><Input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} autoFocus /></Field>
            <Field label="Kahan lagega">
              <Select value={draft.appliesTo} onChange={(e) => setDraft({ ...draft, appliesTo: e.target.value as Term["appliesTo"] })}>
                {Object.entries(APPLIES).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </Select>
            </Field>
          </div>
          <Field label="Clause text"><Textarea value={draft.text} onChange={(e) => setDraft({ ...draft, text: e.target.value })} /></Field>
          <label className="flex items-center gap-2 text-sm">
            <Checkbox checked={draft.isDefault} onChange={(e) => setDraft({ ...draft, isDefault: e.target.checked })} /> Default — har naye bill me apne aap jude
          </label>
          <div className="flex gap-2">
            <Button size="sm" onClick={save}>{draft.id === null ? <><Plus /> Add</> : <><Check /> Update</>}</Button>
            <Button size="sm" variant="outline" onClick={() => setDraft(null)}><X /> Cancel</Button>
          </div>
        </div>
      )}

      <ul className="grid gap-3 md:grid-cols-2">
        {rows.map((t, i) => (
          <li key={t.id} className="flex flex-col gap-2 rounded-xl border bg-card p-4 shadow-card">
            <div className="flex items-start justify-between gap-2">
              <p className="font-bold"><span className="mr-1.5 text-muted-foreground tabular-nums">{i + 1}.</span>{t.title}</p>
              <div className="flex shrink-0 gap-0.5">
                <button type="button" onClick={() => setDraft({ id: t.id, title: t.title, text: t.text, appliesTo: t.appliesTo, isDefault: t.isDefault })} className="flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-brand-text" aria-label={`Edit ${t.title}`} title="Edit">
                  <Pencil className="size-4" />
                </button>
                <button type="button" onClick={() => setDel(t)} className="flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-danger-bg hover:text-danger" aria-label={`Delete ${t.title}`} title="Delete">
                  <Trash2 className="size-4" />
                </button>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">{t.text}</p>
            <div className="mt-auto flex flex-wrap items-center gap-2 pt-1">
              <Badge tone="blue">{APPLIES[t.appliesTo]}</Badge>
              {t.isDefault ? <Badge tone="green">Default</Badge> : <Badge>Optional</Badge>}
              <span className="ml-auto text-xs text-muted-foreground">Updated {t.updated}</span>
            </div>
          </li>
        ))}
      </ul>

      <ConfirmDialog
        open={del !== null}
        title={`“${del?.title ?? ""}” delete karein?`}
        body="Purane bills me ye clause waise hi rahega."
        onClose={() => setDel(null)}
        onConfirm={() => {
          setRows((r) => r.filter((t) => t.id !== del?.id));
          setDel(null);
        }}
      />
    </div>
  );
}
