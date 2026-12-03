import { findFormat } from "@/lib/import/formats";
import { sheetResponse } from "@/lib/excel";

export async function GET(_req: Request, { params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  const f = findFormat(key);
  if (!f) return new Response("Unknown format", { status: 404 });
  return sheetResponse(
    `${f.key}-format.xlsx`,
    f.title.slice(0, 30),
    f.columns.map((c) => (c.required ? `${c.name} *` : c.name)),
    [f.columns.map((c) => c.example)],
    ["* = zaroori column. Example row hata kar apna data bhariye.", ...f.columns.filter((c) => c.note).map((c) => `${c.name}: ${c.note}`)],
  );
}
