import type { Metadata } from "next";
import { Chip } from "@/components/filters";
import { TermsList } from "@/components/refilling/terms-list";
import { istDate } from "@/lib/format";
import { DEMO_TODAY, TERMS } from "@/lib/refilling/data";
import { flat, hrefWith } from "@/lib/url";

export const metadata: Metadata = { title: "T&C Library · Refilling" };

const BASE = "/refilling/terms";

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
      </div>
      <p className="text-sm text-muted-foreground">
        <b>Default</b> clauses har naye bill me apne aap judte hain. Bill banate waqt hata ya jod sakte hain.
      </p>
      <TermsList key={p.for ?? "all"} terms={rows.map((t) => ({ ...t, updated: istDate(t.updatedAt) }))} today={istDate(DEMO_TODAY)} />
    </div>
  );
}
