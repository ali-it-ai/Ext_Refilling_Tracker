import ExcelJS from "exceljs";

const BRAND = "FF004890";

/** One styled sheet: navy header row, frozen, auto widths. */
export async function sheetResponse(filename: string, sheet: string, headers: string[], rows: (string | number)[][], notes?: string[]) {
  const wb = new ExcelJS.Workbook();
  wb.creator = "The Fire Wala OS (Demo)";
  const ws = wb.addWorksheet(sheet, { views: [{ state: "frozen", ySplit: 1 }] });
  ws.addRow(headers);
  ws.getRow(1).eachCell((c) => {
    c.font = { bold: true, color: { argb: "FFFFFFFF" } };
    c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: BRAND } };
  });
  rows.forEach((r) => ws.addRow(r));
  ws.columns.forEach((col, i) => {
    const len = Math.max(headers[i]?.length ?? 8, ...rows.map((r) => String(r[i] ?? "").length));
    col.width = Math.min(50, len + 4);
  });
  if (notes?.length) {
    const n = wb.addWorksheet("Notes");
    notes.forEach((t) => n.addRow([t]));
    n.getColumn(1).width = 90;
  }
  const buf = await wb.xlsx.writeBuffer();
  return new Response(buf as ArrayBuffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
