import type { Metadata } from "next";
import { Download, FileSpreadsheet, Upload } from "lucide-react";
import { ReadOnlyNote, Section } from "@/components/page";
import { Button, LinkButton } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { RECORD_IMPORT_FORMATS } from "@/lib/import/formats";

export const metadata: Metadata = { title: "Import / Export · Refilling Record" };

const API = "/api/refilling-record/export";
const EXPORTS = [
  { title: "Full register", blurb: "Ek row = ek type ki cylinders (paper register jaisa)", href: `${API}` },
  { title: "Per cylinder detail", blurb: "Ek row = ek cylinder — accessories, work, final condition", href: `${API}?view=cylinders` },
  { title: "This FY register", blurb: "1 Apr 2026 se aaj tak", href: `${API}?from=2026-04-01` },
  { title: "This month register", blurb: "December 2026", href: `${API}?from=2026-12-01` },
];

export default function RecordImportExportPage() {
  return (
    <>
      <Section title="Import from Excel">
        <div className="grid gap-4 lg:grid-cols-2">
          {RECORD_IMPORT_FORMATS.map((f) => (
            <Card key={f.key} className="flex flex-col">
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><FileSpreadsheet className="size-5 text-brand-text" /> {f.title}</CardTitle>
                <CardDescription>{f.blurb}</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-1 flex-col gap-3">
                <p className="text-xs text-muted-foreground">Columns: {f.columns.map((c) => c.name + (c.required ? "*" : "")).join(", ")}</p>
                <LinkButton href={`/api/import-format/${f.key}`} variant="outline" size="sm" prefetch={false} className="self-start">
                  <Download /> Download format (Excel)
                </LinkButton>
                <label className="mt-auto flex cursor-pointer flex-col items-center gap-1.5 rounded-lg border border-dashed px-4 py-5 text-center text-sm text-muted-foreground hover:bg-accent">
                  <Upload className="size-5 text-brand-text" />
                  File chuniye (.xlsx)
                  <input type="file" accept=".xlsx" className="sr-only" />
                </label>
                <Button size="sm" disabled>Check file</Button>
              </CardContent>
            </Card>
          ))}
        </div>
        <ReadOnlyNote>Pehle file check hogi — har row ka “ok / skip + kyun” dikhega, phir confirm karke import.</ReadOnlyNote>
      </Section>

      <Section title="Export to Excel">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {EXPORTS.map((e) => (
            <a key={e.href} href={e.href} className="flex items-center gap-3 rounded-xl border bg-card p-4 shadow-card hover:border-brand/40">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand-text"><Download className="size-5" /></span>
              <span>
                <span className="block font-bold">{e.title}</span>
                <span className="block text-sm text-muted-foreground">{e.blurb}</span>
              </span>
            </a>
          ))}
        </div>
      </Section>
    </>
  );
}
