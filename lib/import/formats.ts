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

/** Refilling Record register (separate module, same registry) */
export const RECORD_IMPORT_FORMATS: ImportFormat[] = [
  {
    key: "refill-records",
    title: "Register entries (old data)",
    blurb: "Purana register ek saath daalne ke liye — ek row = ek type ki cylinders. Same Sr. No. ki rows ek entry banengi.",
    columns: [
      { name: "Sr. No.", required: true, example: "1" },
      { name: "Requirement date", required: true, example: "2026-11-14", note: "YYYY-MM-DD" },
      { name: "Sales person", example: "Pooja Sharma" },
      { name: "Client", required: true, example: "Demo Textiles Pvt Ltd" },
      { name: "Address", example: "Sector 12, Demo Nagar" },
      { name: "Contact Person", example: "Mr. A. Verma" },
      { name: "Contact number", example: "9800000000" },
      { name: "Type of cylinder", required: true, example: "ABC", note: "ABC / CO2 / DCP / BC / Water / Foam / Modular" },
      { name: "Brand", example: "FireGuard" },
      { name: "Capacity", required: true, example: "6" },
      { name: "Capacity unit", required: true, example: "kg", note: "kg / litre" },
      { name: "NOS required", required: true, example: "4" },
      { name: "Condition", example: "Ok", note: "Ok / Damaged / Leaking" },
      { name: "Pickup by", example: "team", note: "team / client" },
      { name: "Pickup by (name)", example: "Ravi Kumar" },
      { name: "Pickup date", example: "2026-11-15" },
      { name: "NOS picked", example: "4" },
      { name: "Refilling Date", example: "2026-11-16" },
      { name: "Powder used", example: "24" },
      { name: "Powder unit", example: "kg", note: "kg / g / litre" },
      { name: "Accessories used", example: "Gauge, Ring", note: "comma list — sab cylinders par lagega: Gauge / Hose / Valve / Ring / Belt" },
      { name: "Work performed", example: "Cleaning, Refilling", note: "comma list: Cleaning / Painting / Valve replace / Leak test / Refilling" },
      { name: "Name of technician", example: "Sunil Yadav" },
      { name: "Final condition", example: "Ok", note: "Ok / Repair needed" },
      { name: "Dispatch Date", example: "2026-11-18" },
      { name: "Client Representative", example: "Mr. A. Verma" },
      { name: "Delivery person", example: "Amit Sahu" },
      { name: "NOS handed over", example: "4" },
      { name: "Condition during handover", example: "Good", note: "Ok / Good / Other" },
      { name: "Delivery status", example: "Delivered", note: "Delivered / Pending" },
    ],
  },
];

export function findFormat(key: string) {
  return [...IMPORT_FORMATS, ...RECORD_IMPORT_FORMATS].find((f) => f.key === key);
}
