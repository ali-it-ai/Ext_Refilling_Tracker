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
    title: "Old slips (opening data)",
    blurb: "Purane challan / invoice slips ek saath daalne ke liye — ek row = ek extinguisher type.",
    columns: [
      { name: "S. No.", required: true, example: "436" },
      { name: "Date", required: true, example: "2026-11-15", note: "YYYY-MM-DD" },
      { name: "Client Name", required: true, example: "Demo Textiles Pvt Ltd" },
      { name: "Site Name", example: "Unit 2" },
      { name: "Site Address", example: "Plot 14, Industrial Area" },
      { name: "Contact Person", example: "Mr. A. Verma" },
      { name: "Contact Number", example: "9800000000" },
      { name: "Pickup Date", required: true, example: "2026-11-15" },
      { name: "Pickup By", example: "Ravi Kumar" },
      { name: "Delivery Date", example: "2026-11-17" },
      { name: "Delivered By", example: "Sunil Yadav" },
      { name: "Reason for Pickup", example: "Refilling", note: "Refilling / Maintenance / Replacement / Other" },
      { name: "Condition at Pickup", example: "Good", note: "Good / Damaged / Expired / Other" },
      { name: "Extinguisher Type", required: true, example: "ABC", note: "ABC / CO2 / DCP / BC / Water / Foam / Modular" },
      { name: "Size", example: "6 kg" },
      { name: "Quantity", required: true, example: "4" },
      { name: "Remarks", example: "" },
    ],
  },
  {
    key: "refill-rates",
    title: "Refill rate list",
    blurb: "Type + capacity ke hisaab se refill rate.",
    columns: [
      { name: "Extinguisher Type", required: true, example: "CO2", note: "ABC / CO2 / DCP / BC / Water / Foam / Modular" },
      { name: "Size", required: true, example: "4.5 kg" },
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
