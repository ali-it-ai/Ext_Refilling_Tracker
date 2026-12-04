"use client";

import { useState } from "react";
import { Check, Pencil, Plus, Trash2, X } from "lucide-react";
import { ConfirmDialog } from "@/components/crud";
import { Button } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/input";

type Level = { v: string; l: string };
type Row = { k: number; person: string; level: string; reason: string };

/** Person-level access exceptions: Add · Edit · Update · Delete (local state in the demo). */
export function OverridesEditor({ levels, disabled, initial = [] }: { levels: Level[]; disabled?: boolean; initial?: Omit<Row, "k">[] }) {
  const [rows, setRows] = useState<Row[]>(() => initial.map((r, k) => ({ ...r, k })));
  const [seq, setSeq] = useState(initial.length);
  const [form, setForm] = useState<Row | null>(null); // k = -1 → new
  const [del, setDel] = useState<Row | null>(null);
  const label = (v: string) => levels.find((l) => l.v === v)?.l.split(" — ")[0] ?? v;

  const save = () => {
    if (!form || !form.person.trim()) return;
    if (form.k < 0) {
      setRows((rs) => [...rs, { ...form, k: seq }]);
      setSeq((s) => s + 1);
    } else setRows((rs) => rs.map((r) => (r.k === form.k ? form : r)));
    setForm(null);
  };

  return (
    <div className="flex flex-col gap-3">
      {rows.length === 0 && !form ? (
        <p className="rounded-lg border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">Koi override nahi hai.</p>
      ) : (
        rows.length > 0 && (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Person</th>
                  <th>Access</th>
                  <th>Reason</th>
                  <th className="w-20"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.k}>
                    <td className="font-semibold">{r.person}</td>
                    <td>{label(r.level)}</td>
                    <td className="text-muted-foreground">{r.reason || "—"}</td>
                    <td className="!px-1">
                      {!disabled && (
                        <div className="flex justify-end gap-0.5">
                          <button type="button" onClick={() => setForm(r)} aria-label={`Edit ${r.person}`} title="Edit" className="flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-brand-text"><Pencil className="size-4" /></button>
                          <button type="button" onClick={() => setDel(r)} aria-label={`Delete ${r.person}`} title="Delete" className="flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-danger-bg hover:text-danger"><Trash2 className="size-4" /></button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}

      {form && (
        <div className="grid gap-3 rounded-lg border bg-muted/40 p-3 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-end">
          <Field label="Person ka naam"><Input value={form.person} onChange={(e) => setForm({ ...form, person: e.target.value })} placeholder="Naam likhiye" autoFocus /></Field>
          <Field label="Access">
            <Select value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })}>
              {levels.map((l) => <option key={l.v} value={l.v}>{l.l}</option>)}
            </Select>
          </Field>
          <Field label="Reason"><Input value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} placeholder="Kyun alag access?" /></Field>
          <div className="flex gap-2">
            <Button type="button" size="sm" className="h-10" onClick={save}>{form.k < 0 ? <><Plus /> Add</> : <><Check /> Update</>}</Button>
            <button type="button" onClick={() => setForm(null)} aria-label="Cancel" className="flex size-10 items-center justify-center rounded-md text-muted-foreground hover:bg-accent"><X className="size-4" /></button>
          </div>
        </div>
      )}

      {!disabled && !form && (
        <Button type="button" variant="outline" size="sm" className="self-start" onClick={() => setForm({ k: -1, person: "", level: levels[1]?.v ?? levels[0].v, reason: "" })}>
          <Plus /> Add override
        </Button>
      )}

      <ConfirmDialog
        open={del !== null}
        title={`${del?.person ?? ""} ka override delete karein?`}
        body="Ye vyakti phir se apne designation ka access lega."
        onClose={() => setDel(null)}
        onConfirm={() => {
          setRows((rs) => rs.filter((r) => r.k !== del?.k));
          setDel(null);
        }}
      />
    </div>
  );
}
