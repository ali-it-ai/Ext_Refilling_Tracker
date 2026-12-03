/**
 * DEMO data for the Extinguisher Refilling Tracker.
 * Dummy names and numbers only — no real customers, rates or people.
 * Later this file is replaced by Supabase tables (refill_*), same shapes.
 */

export type ExtType = "ABC Powder" | "CO2" | "Foam (AFFF)" | "Water" | "Clean Agent";
export const EXT_TYPES: ExtType[] = ["ABC Powder", "CO2", "Foam (AFFF)", "Water", "Clean Agent"];

export type BillKind = "challan" | "invoice";
export type BillStatus = "draft" | "sent" | "paid" | "overdue" | "cancelled";

export const BILL_STATUS: Record<BillStatus, { label: string; tone: "neutral" | "green" | "yellow" | "red" | "blue" }> = {
  draft: { label: "Draft", tone: "neutral" },
  sent: { label: "Sent", tone: "blue" },
  paid: { label: "Paid", tone: "green" },
  overdue: { label: "Overdue", tone: "red" },
  cancelled: { label: "Cancelled", tone: "neutral" },
};

export type BillLine = { type: ExtType; capacity: string; qty: number; rate: number };

export type Bill = {
  id: string;
  no: string;
  kind: BillKind;
  customer: string;
  site: string;
  mobile: string | null;
  date: string; // ISO
  dueDate: string | null;
  lines: BillLine[];
  amount: number;
  gst: number;
  status: BillStatus;
  photos: number;
  createdBy: string;
};

export type PhotoStage = "inward" | "refill" | "delivery";
export const PHOTO_STAGE: Record<PhotoStage, string> = {
  inward: "Inward (pickup)",
  refill: "Refilling",
  delivery: "Delivery",
};

export type Photo = {
  id: string;
  billNo: string;
  customer: string;
  stage: PhotoStage;
  type: ExtType;
  takenAt: string;
  takenBy: string;
  gps: boolean;
};

export type Term = {
  id: string;
  title: string;
  appliesTo: "challan" | "invoice" | "both";
  text: string;
  isDefault: boolean;
  updatedAt: string;
};

export type AccessLevel = "none" | "view" | "entry" | "manager";
export type AccessRow = {
  designation: string;
  people: number;
  level: AccessLevel;
  seeRates: boolean;
  approveBills: boolean;
  deletePhotos: boolean;
};

// ── deterministic pseudo-random so every load shows the same demo ──
function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}
const r = rng(2026);
const pick = <T,>(a: readonly T[]) => a[Math.floor(r() * a.length)];

const CUSTOMERS = [
  ["Demo Textiles Pvt Ltd", "Unit 2, Industrial Area"],
  ["Sample City Hospital", "Main Block"],
  ["Example Mall", "Basement Parking"],
  ["Test School Society", "Senior Wing"],
  ["Alpha Warehousing", "Godown 4"],
  ["Beta Pharma", "Plant A"],
  ["Gamma Hotels", "Banquet Hall"],
  ["Delta Apartments RWA", "Tower C"],
  ["Omega Foods", "Cold Store"],
  ["Sigma Motors", "Showroom"],
] as const;

const STAFF = ["Ravi Kumar", "Sunil Yadav", "Pooja Sharma", "Demo Admin"];
const CAPACITY: Record<ExtType, string[]> = {
  "ABC Powder": ["2 kg", "4 kg", "6 kg", "9 kg"],
  CO2: ["2 kg", "4.5 kg", "9 kg"],
  "Foam (AFFF)": ["9 L", "50 L"],
  Water: ["9 L"],
  "Clean Agent": ["2 kg", "4 kg"],
};
const RATE: Record<ExtType, number> = { "ABC Powder": 380, CO2: 650, "Foam (AFFF)": 520, Water: 260, "Clean Agent": 1450 };

const TODAY = new Date("2026-12-03T10:00:00+05:30");
const daysAgo = (n: number) => new Date(TODAY.getTime() - n * 86_400_000).toISOString();

export const BILLS: Bill[] = Array.from({ length: 128 }, (_, i) => {
  const kind: BillKind = r() < 0.45 ? "challan" : "invoice";
  const [customer, site] = pick(CUSTOMERS);
  const lines: BillLine[] = Array.from({ length: 1 + Math.floor(r() * 3) }, () => {
    const type = pick(EXT_TYPES);
    return { type, capacity: pick(CAPACITY[type]), qty: 1 + Math.floor(r() * 12), rate: RATE[type] };
  });
  const amount = lines.reduce((s, l) => s + l.qty * l.rate, 0);
  const age = Math.floor(Math.pow(r(), 1.5) * 240);
  const roll = r();
  let status: BillStatus = roll < 0.12 ? "draft" : roll < 0.5 ? "sent" : roll < 0.9 ? "paid" : "cancelled";
  if (status === "sent" && age > 30 && kind === "invoice") status = "overdue";
  const n = 128 - i;
  return {
    id: `b${n}`,
    no: `${kind === "challan" ? "CH" : "INV"}/26-27/${String(n).padStart(4, "0")}`,
    kind,
    customer,
    site,
    mobile: r() < 0.85 ? `98${String(Math.floor(r() * 1e8)).padStart(8, "0")}` : null,
    date: daysAgo(age),
    dueDate: kind === "invoice" ? daysAgo(age - 30) : null,
    lines,
    amount,
    gst: kind === "invoice" ? Math.round(amount * 0.18) : 0,
    status,
    photos: r() < 0.2 ? 0 : 1 + Math.floor(r() * 6),
    createdBy: pick(STAFF),
  };
})
  // number bills in date order, per type (CH/… and INV/… run separately)
  .sort((a, b) => a.date.localeCompare(b.date))
  .map((b, _i, all) => {
    const n = all.filter((x) => x.kind === b.kind && x.date <= b.date).length;
    return { ...b, no: `${b.kind === "challan" ? "CH" : "INV"}/26-27/${String(n).padStart(4, "0")}` };
  })
  .sort((a, b) => b.date.localeCompare(a.date));

export const PHOTOS: Photo[] = BILLS.slice(0, 40).flatMap((b, i) =>
  (["inward", "refill", "delivery"] as PhotoStage[]).slice(0, 1 + (i % 3)).map((stage, j) => ({
    id: `${b.id}-p${j}`,
    billNo: b.no,
    customer: b.customer,
    stage,
    type: b.lines[0].type,
    takenAt: new Date(Math.min(TODAY.getTime(), new Date(b.date).getTime() + j * 86_400_000)).toISOString(),
    takenBy: b.createdBy,
    gps: (i + j) % 5 !== 0,
  })),
);

export const TERMS: Term[] = [
  { id: "t1", title: "Refill validity", appliesTo: "both", text: "Refilled extinguishers are valid for 12 months from the refilling date, subject to normal use and storage.", isDefault: true, updatedAt: daysAgo(40) },
  { id: "t2", title: "Payment terms", appliesTo: "invoice", text: "Payment due within 30 days from the invoice date. Late payment may attract interest as per company policy.", isDefault: true, updatedAt: daysAgo(12) },
  { id: "t3", title: "Hydro test", appliesTo: "both", text: "Cylinders older than the hydro-test interval will be hydro-tested at extra cost after customer approval.", isDefault: false, updatedAt: daysAgo(90) },
  { id: "t4", title: "Pickup & delivery", appliesTo: "challan", text: "Cylinders picked up against this challan will be delivered back within 3 working days.", isDefault: true, updatedAt: daysAgo(5) },
  { id: "t5", title: "Damaged parts", appliesTo: "both", text: "Damaged valves, hoses or gauges are replaced at extra cost; old parts are returned on request.", isDefault: false, updatedAt: daysAgo(60) },
  { id: "t6", title: "Jurisdiction", appliesTo: "invoice", text: "Subject to local jurisdiction only. E. & O.E.", isDefault: true, updatedAt: daysAgo(200) },
];

export const ACCESS: AccessRow[] = [
  { designation: "Admin", people: 1, level: "manager", seeRates: true, approveBills: true, deletePhotos: true },
  { designation: "Service manager", people: 2, level: "manager", seeRates: true, approveBills: true, deletePhotos: false },
  { designation: "Accounts executive", people: 2, level: "entry", seeRates: true, approveBills: false, deletePhotos: false },
  { designation: "Store keeper", people: 1, level: "entry", seeRates: false, approveBills: false, deletePhotos: false },
  { designation: "Service technician", people: 6, level: "entry", seeRates: false, approveBills: false, deletePhotos: false },
  { designation: "Sales executive", people: 4, level: "view", seeRates: false, approveBills: false, deletePhotos: false },
  { designation: "Site crew", people: 14, level: "none", seeRates: false, approveBills: false, deletePhotos: false },
];

export const DEMO_TODAY = TODAY;

export function billTotal(b: Bill) {
  return b.amount + b.gst;
}

export function cylinders(b: Bill) {
  return b.lines.reduce((s, l) => s + l.qty, 0);
}
