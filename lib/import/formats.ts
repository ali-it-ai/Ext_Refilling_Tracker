/** Registry of every Excel import format. Each gets a "Download format (Excel)" button. */
export type ImportFormat = {
  key: string;
  title: string;
  blurb: string;
  columns: { name: string; required?: boolean; example: string; note?: string }[];
};

export const IMPORT_FORMATS: ImportFormat[] = [
  {
    key: "refill-bills",
    title: "Old bills (opening data)",
    blurb: "Purane challan / invoice ek saath daalne ke liye.",
    columns: [
      { name: "Bill type", required: true, example: "challan", note: "challan / invoice" },
      { name: "Bill no.", required: true, example: "CH/26-27/0001" },
      { name: "Date", required: true, example: "2026-11-15", note: "YYYY-MM-DD" },
      { name: "Customer", required: true, example: "Demo Textiles Pvt Ltd" },
      { name: "Site", example: "Unit 2" },
      { name: "Mobile", example: "9800000000" },
      { name: "Extinguisher type", required: true, example: "ABC Powder" },
      { name: "Capacity", example: "6 kg" },
      { name: "Qty", required: true, example: "4" },
      { name: "Rate", example: "380" },
    ],
  },
  {
    key: "refill-rates",
    title: "Refill rate list",
    blurb: "Type + capacity ke hisaab se refill rate.",
    columns: [
      { name: "Extinguisher type", required: true, example: "CO2" },
      { name: "Capacity", required: true, example: "4.5 kg" },
      { name: "Rate", required: true, example: "650" },
      { name: "Effective from", example: "2026-04-01" },
    ],
  },
  {
    key: "refill-terms",
    title: "T&C clauses",
    blurb: "T&C library me clauses ek saath.",
    columns: [
      { name: "Title", required: true, example: "Refill validity" },
      { name: "Applies to", required: true, example: "both", note: "challan / invoice / both" },
      { name: "Text", required: true, example: "Valid for 12 months…" },
      { name: "Default", example: "yes", note: "yes / no" },
    ],
  },
];

export function findFormat(key: string) {
  return IMPORT_FORMATS.find((f) => f.key === key);
}
