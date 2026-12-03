import type { Metadata } from "next";
import { Pencil, Plus } from "lucide-react";
import { Chip } from "@/components/filters";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { istDate } from "@/lib/format";
import { TERMS } from "@/lib/refilling/data";
import { flat, hrefWith } from "@/lib/url";

export const metadata: Metadata = { title: "T&C Library · Refilling" };

const BASE = "/refilling/terms";
const APPLIES = { both: "Challan + Invoice", challan: "Challan", invoice: "Invoice" } as const;

export default async function TermsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const p = flat(await searchParams);
  const rows = TERMS.filter((t) => !p.for || t.appliesTo === p.for || t.appliesTo === "both");
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
          <Chip href={hrefWith(BASE, p, { for: undefined })} active={!p.for} label="All" count={TERMS.length} />
          <Chip href={hrefWith(BASE, p, { for: "challan" })} active={p.for === "challan"} label="Challan" count={TERMS.filter((t) => t.appliesTo !== "invoice").length} />
          <Chip href={hrefWith(BASE, p, { for: "invoice" })} active={p.for === "invoice"} label="Invoice" count={TERMS.filter((t) => t.appliesTo !== "challan").length} />
        </div>
        <Button size="sm" disabled><Plus /> New clause</Button>
      </div>
      <p className="text-sm text-muted-foreground">
        <b>Default</b> clauses har naye bill me apne aap judte hain. Bill banate waqt hata ya jod sakte hain.
      </p>
      <ul className="grid gap-3 md:grid-cols-2">
        {rows.map((t, i) => (
          <li key={t.id} className="flex flex-col gap-2 rounded-xl border bg-card p-4 shadow-card">
            <div className="flex items-start justify-between gap-2">
              <p className="font-bold"><span className="mr-1.5 text-muted-foreground tabular-nums">{i + 1}.</span>{t.title}</p>
              <button className="flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-accent" aria-label={`Edit ${t.title}`} disabled>
                <Pencil className="size-4" />
              </button>
            </div>
            <p className="text-sm text-muted-foreground">{t.text}</p>
            <div className="mt-auto flex flex-wrap items-center gap-2 pt-1">
              <Badge tone="blue">{APPLIES[t.appliesTo]}</Badge>
              {t.isDefault ? <Badge tone="green">Default</Badge> : <Badge>Optional</Badge>}
              <span className="ml-auto text-xs text-muted-foreground">Updated {istDate(t.updatedAt)}</span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
