/**
 * DEMO data for the Extinguisher Refilling Tracker.
 * Fields follow the paper "CHALLAN / INVOICE" slip (S. No., client, pickup, delivery,
 * reason, condition, extinguisher type & quantity, signatures, remarks).
 * Dummy names and numbers only. Later this becomes Supabase tables, same shapes.
 */

/** The 7 rows printed on the slip, in the same order */
export const EXT_TYPES = ["ABC", "CO2", "DCP", "BC", "Water", "Foam", "Modular"] as const;
export type ExtType = (typeof EXT_TYPES)[number];

export const PICKUP_TYPES = ["Company pickup", "Client drop at office", "Transport / courier"] as const;
export const DELIVERY_TYPES = ["Company delivery", "Client collects from office", "Transport / courier"] as const;
/** "Condition at Pickup / Delivery" inside the boxes */
export const BOX_CONDITIONS = ["Good", "Refurbished", "New", "Other"] as const;
/** "Reason for Pickup" line */
export const REASONS = ["Refilling", "Maintenance", "Replacement", "Other"] as const;
/** "Condition at Pickup" line below the boxes */
export const CYL_CONDITIONS = ["Good", "Damaged", "Expired", "Other"] as const;

export type BoxCondition = (typeof BOX_CONDITIONS)[number];
export type Reason = (typeof REASONS)[number];
export type CylCondition = (typeof CYL_CONDITIONS)[number];

export type BillStatus = "draft" | "sent" | "paid" | "overdue" | "cancelled";

export const BILL_STATUS: Record<BillStatus, { label: string; tone: "neutral" | "green" | "yellow" | "red" | "blue" }> = {
  draft: { label: "Draft", tone: "neutral" },
  sent: { label: "Sent", tone: "blue" },
  paid: { label: "Paid", tone: "green" },
  overdue: { label: "Overdue", tone: "red" },
  cancelled: { label: "Cancelled", tone: "neutral" },
};

export type BillLine = { type: ExtType; size: string; qty: number };

export type Movement = {
  date: string; // ISO
  time: string; // "10:30 am"
  type: string;
  technician: string;
  condition: BoxCondition;
  clientSigned: boolean;
  totalCylinders: number;
};

export type Bill = {
  id: string;
  sNo: number;
  date: string; // ISO — slip date
  clientName: string;
  siteName: string;
  siteAddress: string;
  contactPerson: string;
  contactNumber: string | null;
  pickup: Movement;
  delivery: Movement | null; // null = not delivered yet
  reason: Reason;
  cylCondition: CylCondition;
  lines: BillLine[];
  clientSigned: boolean;
  remarks: string;
  /** billing — filled by accounts, hidden from people without the rate right */
  amount: number;
  gst: number;
  status: BillStatus;
  photos: number;
  createdBy: string;
};

export type PhotoStage = "inward" | "refill" | "delivery";
export const PHOTO_STAGE: Record<PhotoStage, string> = {
  inward: "Pickup",
  refill: "Refilling",
  delivery: "Delivery",
};

export type Photo = {
  id: string;
  billId: string;
  sNo: number;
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
  ["Demo Textiles Pvt Ltd", "Unit 2", "Plot 14, Industrial Area, Demo Nagar", "Mr. A. Verma"],
  ["Sample City Hospital", "Main Block", "Station Road, Sample City", "Ms. R. Singh"],
  ["Example Mall", "Basement Parking", "Ring Road, Example Town", "Mr. K. Das"],
  ["Test School Society", "Senior Wing", "Sector 5, Test Colony", "Mrs. P. Nair"],
  ["Alpha Warehousing", "Godown 4", "NH Bypass, Alpha Village", "Mr. S. Khan"],
  ["Beta Pharma", "Plant A", "Phase 2, Beta Industrial Estate", "Mr. D. Rao"],
  ["Gamma Hotels", "Banquet Hall", "Civil Lines, Gamma City", "Ms. N. Gupta"],
  ["Delta Apartments RWA", "Tower C", "Delta Enclave, Block C", "Mr. J. Mehta"],
  ["Omega Foods", "Cold Store", "Mandi Road, Omega Town", "Mr. T. Patel"],
  ["Sigma Motors", "Showroom", "GE Road, Sigma City", "Ms. L. Joshi"],
] as const;

export const TECHS = ["Ravi Kumar", "Sunil Yadav", "Amit Sahu", "Deepak Verma"];
const STAFF = ["Ravi Kumar", "Pooja Sharma", "Demo Admin"];
export const SIZES: Record<ExtType, string[]> = {
  ABC: ["2 kg", "4 kg", "6 kg", "9 kg"],
  CO2: ["2 kg", "4.5 kg", "9 kg"],
  DCP: ["4 kg", "6 kg", "9 kg"],
  BC: ["4 kg", "6 kg"],
  Water: ["9 L"],
  Foam: ["9 L", "50 L"],
  Modular: ["5 kg", "10 kg"],
};
const RATE: Record<ExtType, number> = { ABC: 380, CO2: 650, DCP: 340, BC: 360, Water: 260, Foam: 520, Modular: 900 };
const TIMES = ["9:30 am", "10:15 am", "11:00 am", "12:30 pm", "2:00 pm", "3:45 pm", "5:00 pm"];

const TODAY = new Date("2026-12-03T10:00:00+05:30");
const DAY = 86_400_000;
const daysAgo = (n: number) => new Date(TODAY.getTime() - n * DAY).toISOString();

const START_SNO = 309;

export const BILLS: Bill[] = Array.from({ length: 128 }, (): Bill => {
  const [clientName, siteName, siteAddress, contactPerson] = pick(CUSTOMERS);
  const used = new Set<ExtType>();
  const lines: BillLine[] = [];
  for (let k = 0, n = 1 + Math.floor(r() * 3); k < n; k++) {
    const type = pick(EXT_TYPES);
    if (used.has(type)) continue;
    used.add(type);
    lines.push({ type, size: pick(SIZES[type]), qty: 1 + Math.floor(r() * 12) });
  }
  lines.sort((a, b) => EXT_TYPES.indexOf(a.type) - EXT_TYPES.indexOf(b.type));
  const total = lines.reduce((s, l) => s + l.qty, 0);
  const amount = lines.reduce((s, l) => s + l.qty * RATE[l.type], 0);
  const age = Math.floor(Math.pow(r(), 1.5) * 240);
  const roll = r();
  let status: BillStatus = roll < 0.12 ? "draft" : roll < 0.5 ? "sent" : roll < 0.9 ? "paid" : "cancelled";
  if (status === "sent" && age > 30) status = "overdue";
  const delivered = age > 3 || r() < 0.3;
  const deliveryAge = Math.max(0, age - 1 - Math.floor(r() * 3));
  return {
    id: "",
    sNo: 0,
    date: daysAgo(age),
    clientName,
    siteName,
    siteAddress,
    contactPerson,
    contactNumber: r() < 0.85 ? `98${String(Math.floor(r() * 1e8)).padStart(8, "0")}` : null,
    pickup: {
      date: daysAgo(age),
      time: pick(TIMES),
      type: pick(PICKUP_TYPES),
      technician: pick(TECHS),
      condition: r() < 0.8 ? "Good" : pick(BOX_CONDITIONS),
      clientSigned: r() < 0.92,
      totalCylinders: total,
    },
    delivery: delivered
      ? {
          date: daysAgo(deliveryAge),
          time: pick(TIMES),
          type: pick(DELIVERY_TYPES),
          technician: pick(TECHS),
          condition: r() < 0.75 ? "Refurbished" : "Good",
          clientSigned: r() < 0.9,
          totalCylinders: total,
        }
      : null,
    reason: r() < 0.7 ? "Refilling" : pick(REASONS),
    cylCondition: r() < 0.7 ? "Good" : pick(CYL_CONDITIONS),
    lines,
    clientSigned: r() < 0.9,
    remarks: r() < 0.25 ? pick(["Ek cylinder ka valve badla", "Gauge damaged — replace kiya", "Client ne hydro test ke liye bola", "2 cylinders expired the"]) : "",
    amount,
    gst: Math.round(amount * 0.18),
    status,
    photos: r() < 0.2 ? 0 : 1 + Math.floor(r() * 6),
    createdBy: pick(STAFF),
  };
})
  // S. No. runs in date order, like the printed book
  .sort((a, b) => a.date.localeCompare(b.date))
  .map((b, i) => ({ ...b, sNo: START_SNO + i, id: String(START_SNO + i) }))
  .sort((a, b) => b.sNo - a.sNo);

export const PHOTOS: Photo[] = BILLS.slice(0, 40).flatMap((b, i) =>
  (["inward", "refill", "delivery"] as PhotoStage[]).slice(0, 1 + (i % 3)).map((stage, j) => ({
    id: `${b.id}-p${j}`,
    billId: b.id,
    sNo: b.sNo,
    customer: b.clientName,
    stage,
    type: b.lines[0].type,
    takenAt: new Date(Math.min(TODAY.getTime(), new Date(b.date).getTime() + j * DAY)).toISOString(),
    takenBy: b.pickup.technician,
    gps: (i + j) % 5 !== 0,
  })),
);

export const TERMS: Term[] = [
  { id: "t1", title: "Signature at both ends", appliesTo: "both", text: "Client must sign at both pickup and delivery. This slip will be used for internal record keeping and future reference.", isDefault: true, updatedAt: daysAgo(3) },
  { id: "t2", title: "Refill validity", appliesTo: "both", text: "Refilled extinguishers are valid for 12 months from the refilling date, subject to normal use and storage.", isDefault: true, updatedAt: daysAgo(40) },
  { id: "t3", title: "Payment terms", appliesTo: "invoice", text: "Payment due within 30 days from the invoice date. Late payment may attract interest as per company policy.", isDefault: true, updatedAt: daysAgo(12) },
  { id: "t4", title: "Hydro test", appliesTo: "both", text: "Cylinders older than the hydro-test interval will be hydro-tested at extra cost after customer approval.", isDefault: false, updatedAt: daysAgo(90) },
  { id: "t5", title: "Pickup & delivery", appliesTo: "challan", text: "Cylinders picked up against this challan will be delivered back within 3 working days.", isDefault: true, updatedAt: daysAgo(5) },
  { id: "t6", title: "Damaged parts", appliesTo: "both", text: "Damaged valves, hoses or gauges are replaced at extra cost; old parts are returned on request.", isDefault: false, updatedAt: daysAgo(60) },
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
export const NEXT_SNO = START_SNO + BILLS.length;

export function billTotal(b: Bill) {
  return b.amount + b.gst;
}

export function cylinders(b: Bill) {
  return b.lines.reduce((s, l) => s + l.qty, 0);
}

/** Missing signatures anywhere on the slip */
export function signMissing(b: Bill) {
  return !b.pickup.clientSigned || (b.delivery !== null && !b.delivery.clientSigned) || !b.clientSigned;
}
