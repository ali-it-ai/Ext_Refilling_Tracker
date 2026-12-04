"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Check, Pencil, Plus, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

/* ─────────── demo toast ─────────── */

export function useToast() {
  const [msg, setMsg] = useState<string | null>(null);
  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setMsg(null), 3000);
    return () => clearTimeout(t);
  }, [msg]);
  const node = msg ? (
    <div role="status" className="fixed inset-x-4 bottom-20 z-50 mx-auto max-w-sm rounded-lg bg-foreground px-4 py-3 text-center text-sm font-medium text-background shadow-lg md:bottom-6">
      {msg}
    </div>
  ) : null;
  return { show: setMsg, node };
}

/* ─────────── confirm dialog ─────────── */

export function ConfirmDialog({ open, title, body, confirmLabel = "Delete", onConfirm, onClose }: { open: boolean; title: string; body?: string; confirmLabel?: string; onConfirm: () => void; onClose: () => void }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center" onClick={onClose}>
      <div role="alertdialog" aria-modal="true" aria-label={title} className="w-full max-w-sm rounded-xl bg-card p-5 shadow-lg" onClick={(e) => e.stopPropagation()}>
        <p className="text-base font-bold">{title}</p>
        {body && <p className="mt-1 text-sm text-muted-foreground">{body}</p>}
        <div className="mt-5 flex justify-end gap-2">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>Cancel</Button>
          <Button type="button" variant="destructive" size="sm" onClick={onConfirm}>
            <Trash2 /> {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}

/* ─────────── Delete button (with confirm) ─────────── */

export function DeleteButton({ what, iconOnly, className, onDeleted }: { what: string; iconOnly?: boolean; className?: string; onDeleted?: () => void }) {
  const [open, setOpen] = useState(false);
  const toast = useToast();
  return (
    <>
      {iconOnly ? (
        <button type="button" onClick={() => setOpen(true)} aria-label={`Delete ${what}`} title="Delete" className={cn("flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-danger-bg hover:text-danger", className)}>
          <Trash2 className="size-4" />
        </button>
      ) : (
        <Button type="button" variant="outline" size="sm" onClick={() => setOpen(true)} className={cn("text-danger hover:bg-danger-bg", className)}>
          <Trash2 /> Delete
        </Button>
      )}
      <ConfirmDialog
        open={open}
        title={`${what} delete karein?`}
        body="Delete hone ke baad ye wapas nahi aayega. Audit log me entry jayegi."
        onClose={() => setOpen(false)}
        onConfirm={() => {
          setOpen(false);
          if (onDeleted) onDeleted();
          else toast.show("Demo — delete abhi save nahi hota.");
        }}
      />
      {toast.node}
    </>
  );
}

/* ─────────── Edit + Delete for a table row ─────────── */

export function RowActions({ editHref, what }: { editHref: string; what: string }) {
  return (
    <div className="flex flex-col items-center gap-0.5">
      <Link href={editHref} aria-label={`Edit ${what}`} title="Edit" className="flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-brand-text">
        <Pencil className="size-4" />
      </Link>
      <DeleteButton what={what} iconOnly />
    </div>
  );
}

/* ─────────── Editable list: Add · Edit · Update · Delete ─────────── */

export function EditableList({ items, label, disabled, placeholder = "Naya option likhiye" }: { items: readonly string[]; label: string; disabled?: boolean; placeholder?: string }) {
  const [list, setList] = useState<string[]>([...items]);
  const [editing, setEditing] = useState<number | null>(null);
  const [draft, setDraft] = useState("");
  const [add, setAdd] = useState("");
  const [del, setDel] = useState<number | null>(null);

  const commit = () => {
    const v = draft.trim();
    if (editing === null || !v) return;
    setList((l) => l.map((x, i) => (i === editing ? v : x)));
    setEditing(null);
  };
  const doAdd = () => {
    const v = add.trim();
    if (!v || list.includes(v)) return;
    setList((l) => [...l, v]);
    setAdd("");
  };

  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-semibold">{label}</span>
      <ul className="divide-y rounded-lg border">
        {list.map((x, i) => (
          <li key={`${x}-${i}`} className="flex min-h-10 items-center gap-2 px-3 py-1">
            {editing === i ? (
              <>
                <Input value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), commit())} className="h-8" autoFocus aria-label={`${label} edit`} />
                <Button type="button" size="sm" onClick={commit}><Check /> Update</Button>
                <button type="button" onClick={() => setEditing(null)} aria-label="Cancel" className="flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-accent"><X className="size-4" /></button>
              </>
            ) : (
              <>
                <span className="flex-1 text-sm">{x}</span>
                {!disabled && (
                  <>
                    <button type="button" onClick={() => (setEditing(i), setDraft(x))} aria-label={`Edit ${x}`} title="Edit" className="flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-brand-text"><Pencil className="size-4" /></button>
                    <button type="button" onClick={() => setDel(i)} aria-label={`Delete ${x}`} title="Delete" className="flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-danger-bg hover:text-danger"><Trash2 className="size-4" /></button>
                  </>
                )}
              </>
            )}
          </li>
        ))}
        {list.length === 0 && <li className="px-3 py-3 text-sm text-muted-foreground">Koi option nahi hai.</li>}
      </ul>
      {!disabled && (
        <div className="flex gap-2">
          <Input value={add} onChange={(e) => setAdd(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), doAdd())} placeholder={placeholder} className="h-9" aria-label={`${label} add`} />
          <Button type="button" variant="outline" size="sm" onClick={doAdd} className="h-9 shrink-0"><Plus /> Add</Button>
        </div>
      )}
      <ConfirmDialog
        open={del !== null}
        title={`“${del !== null ? list[del] : ""}” delete karein?`}
        body="Purane records me ye value waise hi rahegi."
        onClose={() => setDel(null)}
        onConfirm={() => {
          setList((l) => l.filter((_, i) => i !== del));
          setDel(null);
        }}
      />
    </div>
  );
}

/* ─────────── Free rows: user adds any label + value ─────────── */

export function ExtraRows({ name, title = "Aur jaankari (apni rows)", hint = "Kisi bhi cheez ke liye nayi row jodiye — jaise seal no., batch no., remark." }: { name: string; title?: string; hint?: string }) {
  const [rows, setRows] = useState<{ k: number; label: string; value: string }[]>([]);
  const [seq, setSeq] = useState(0);
  return (
    <div className="flex flex-col gap-2">
      <div>
        <p className="text-sm font-semibold">{title}</p>
        <p className="text-xs text-muted-foreground">{hint}</p>
      </div>
      {rows.map((r, i) => (
        <div key={r.k} className="grid grid-cols-[1fr_auto] gap-2 sm:grid-cols-[14rem_1fr_auto]">
          <Input name={`${name}_label`} value={r.label} onChange={(e) => setRows((rs) => rs.map((x) => (x.k === r.k ? { ...x, label: e.target.value } : x)))} placeholder="Row ka naam" aria-label={`Row ${i + 1} naam`} className="col-span-1" />
          <Input name={`${name}_value`} value={r.value} onChange={(e) => setRows((rs) => rs.map((x) => (x.k === r.k ? { ...x, value: e.target.value } : x)))} placeholder="Value" aria-label={`Row ${i + 1} value`} className="order-3 col-span-2 sm:order-none sm:col-span-1" />
          <button type="button" onClick={() => setRows((rs) => rs.filter((x) => x.k !== r.k))} aria-label={`Row ${i + 1} delete`} title="Delete row" className="flex size-10 items-center justify-center rounded-md text-muted-foreground hover:bg-danger-bg hover:text-danger">
            <Trash2 className="size-4" />
          </button>
        </div>
      ))}
      <Button type="button" variant="outline" size="sm" className="self-start" onClick={() => (setRows((rs) => [...rs, { k: seq, label: "", value: "" }]), setSeq((s) => s + 1))}>
        <Plus /> Nayi row jodein
      </Button>
    </div>
  );
}

/* ─────────── tiny inline "add your own option" ─────────── */

export function AddOption({ label, onAdd }: { label: string; onAdd: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  const [v, setV] = useState("");
  if (!open)
    return (
      <button type="button" onClick={() => setOpen(true)} className="inline-flex min-h-8 items-center gap-1 rounded-full border border-dashed px-2.5 text-xs font-medium text-brand-text hover:bg-brand-soft">
        <Plus className="size-3.5" /> {label}
      </button>
    );
  const done = () => {
    if (v.trim()) onAdd(v.trim());
    setV("");
    setOpen(false);
  };
  return (
    <span className="inline-flex items-center gap-1">
      <Input value={v} onChange={(e) => setV(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), done())} placeholder="Naam likhiye" className="h-8 w-36 text-xs" autoFocus aria-label={label} />
      <Button type="button" size="sm" className="h-8" onClick={done}>Add</Button>
      <button type="button" onClick={() => setOpen(false)} aria-label="Cancel" className="flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-accent"><X className="size-4" /></button>
    </span>
  );
}
