/**
 * DEMO data for the "Refilling Record" register.
 * One record = one receipt of cylinders from one client, followed through
 * refilling / service → dispatch → handover. Dummy names and numbers only.
 */
import { EXT_TYPES, DEMO_TODAY, TECHS, type ExtType } from "@/lib/refilling/data";

export { EXT_TYPES, DEMO_TODAY, TECHS };
export type { ExtType };

export const CAP_UNITS = ["kg", "litre"] as const;
export const POWDER_UNITS = ["kg", "g", "litre"] as const;
export const RECEIVED_CONDITIONS = ["Ok", "Damaged", "Leaking"] as const;
export const ACCESSORIES = ["Gauge", "Hose", "Valve", "Ring", "Belt"] as const;
export const WORKS = ["Cleaning", "Painting", "Valve replace", "Leak test", "Refilling"] as const;
export const FINAL_CONDITIONS = ["Ok", "Repair needed"] as const;
export const HANDOVER_CONDITIONS = ["Ok", "Good", "Other"] as const;
export const DELIVERY_STATUSES = ["Delivered", "Pending"] as const;
/** Brand suggestions — the field is free text, these only show as suggestions */
export const BRANDS = ["FireGuard", "SafeLine", "FlameStop", "AquaShield", "Client ka brand"] as const;

export type CapUnit = (typeof CAP_UNITS)[number];
export type PowderUnit = (typeof POWDER_UNITS)[number];
export type ReceivedCondition = (typeof RECEIVED_CONDITIONS)[number];
export type Accessory = (typeof ACCESSORIES)[number];
export type Work = (typeof WORKS)[number];
export type FinalCondition = (typeof FINAL_CONDITIONS)[number];
export type HandoverCondition = (typeof HANDOVER_CONDITIONS)[number];
export type DeliveryStatus = (typeof DELIVERY_STATUSES)[number];

/** Service done on ONE cylinder (accessories and work can be many) */
export type CylinderService = { accessories: Accessory[]; work: Work[]; final: FinalCondition };

/**
 * One type of cylinder in the job.
 * Sales fills type/brand/capacity/nos/condition (requirement) → pickup person ticks `picked` →
 * service manager fills `cylinders` (one per picked cylinder) → delivery person ticks `handed`.
 */
export type RecordLine = {
  type: ExtType;
  brand: string;
  capacity: number;
  unit: CapUnit;
  nos: number; // required (from Sales)
  condition: ReceivedCondition; // as told by the client / Sales
  picked: number; // ticked by the pickup person
  handed: number; // ticked by the delivery person
  cylinders: CylinderService[]; // service — one per picked cylinder
};

export type RefillRecord = {
  id: string;
  srNo: number;
  // ── Register: receipt / client ──
  reqDate: string; // entry date
  salesBy: string;
  receivedFrom: string; // client name
  address: string;
  phone: string;
  contactPerson: string;
  broughtBy: { by: "team" | "client"; name: string | null }; // who picks up (shown in Pickup & Delivery)
  pickupPlan: string; // planned pickup date (Pickup list: Today / Previous day / Tomorrow)
  salesNote: string | null;
  lines: RecordLine[];
  // ── Pickup checklist (pickup person ticks) ──
  receiptDate: string | null; // null = pickup not done yet
  pickupRemark: string | null;
  // ── Refilling / service (register) ──
  refillingDate: string | null;
  powderUsed: { qty: number; unit: PowderUnit } | null;
  technician: string | null;
  // ── Dispatch & handover (register) ──
  deliveryPlan: string | null; // planned delivery date (Delivery list)
  dispatchDate: string | null;
  clientRep: string | null;
  deliveryBy: string | null;
  vehicle: string | null;
  dispatchNote: string | null;
  // ── Delivery checklist (delivery person ticks → status becomes Delivered) ──
  deliveryCheckedAt: string | null;
  handoverCondition: HandoverCondition | null;
  handoverOther: string | null;
  deliveryStatus: DeliveryStatus;
  createdBy: string;
};

/** Who can use which part of the module */
export type AccessRow = {
  designation: string;
  people: number;
  field: boolean; // Pickup & Delivery — tick only, no add / edit / delete
  register: boolean; // Service Manager — register add / edit
  editAfterDelivery: boolean;
  export: boolean;
};

// ── deterministic pseudo-random ──
function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}
const r = rng(4242);
const pick = <T,>(a: readonly T[]) => a[Math.floor(r() * a.length)];
const subset = <T,>(a: readonly T[], p: number) => a.filter(() => r() < p);

export const CLIENTS = [
  ["Demo Textiles Pvt Ltd", "Mr. A. Verma"],
  ["Sample City Hospital", "Ms. R. Singh"],
  ["Example Mall", "Mr. K. Das"],
  ["Test School Society", "Mrs. P. Nair"],
  ["Alpha Warehousing", "Mr. S. Khan"],
  ["Beta Pharma", "Mr. D. Rao"],
  ["Gamma Hotels", "Ms. N. Gupta"],
  ["Delta Apartments RWA", "Mr. J. Mehta"],
  ["Omega Foods", "Mr. T. Patel"],
  ["Sigma Motors", "Ms. L. Joshi"],
] as const;

const CAPS: Record<ExtType, [number, CapUnit][]> = {
  ABC: [[2, "kg"], [4, "kg"], [6, "kg"], [9, "kg"]],
  CO2: [[2, "kg"], [4.5, "kg"], [9, "kg"]],
  DCP: [[4, "kg"], [6, "kg"], [9, "kg"]],
  BC: [[4, "kg"], [6, "kg"]],
  Water: [[9, "litre"]],
  Foam: [[9, "litre"], [50, "litre"]],
  Modular: [[5, "kg"], [10, "kg"]],
};
const POWDER_TYPES: ExtType[] = ["ABC", "DCP", "BC", "Modular"];
const DAY = 86_400_000;
const daysAgo = (n: number) => new Date(DEMO_TODAY.getTime() - n * DAY).toISOString();
const START_SR = 1;

const AREAS = ["Sector 12, Demo Nagar", "Industrial Area Phase 2", "MG Road, Sample City", "Station Road", "Ring Road, Block C", "Civil Lines"];

export const RECORDS: RefillRecord[] = Array.from({ length: 96 }, (_, i): RefillRecord => {
  const [receivedFrom, contactPerson] = pick(CLIENTS);
  const age = i < 5 ? 0 : Math.floor(Math.pow(r(), 1.5) * 200);
  const picked = i >= 5;
  const used = new Set<ExtType>();
  const lines: RecordLine[] = [];
  for (let k = 0, n = 1 + Math.floor(r() * 3); k < n; k++) {
    const type = pick(EXT_TYPES);
    if (used.has(type)) continue;
    used.add(type);
    const [capacity, unit] = pick(CAPS[type]);
    const nos = 1 + Math.floor(r() * 6);
    const condition: ReceivedCondition = r() < 0.75 ? "Ok" : r() < 0.6 ? "Damaged" : "Leaking";
    const got = !picked ? 0 : r() < 0.08 ? nos - 1 : nos;
    lines.push({
      type,
      brand: pick(BRANDS.slice(0, 4)),
      capacity,
      unit,
      nos,
      condition,
      picked: got,
      handed: 0,
      cylinders: Array.from({ length: got }, () => ({
        accessories: subset(ACCESSORIES, condition === "Ok" ? 0.12 : 0.4),
        work: ["Cleaning", ...subset(["Painting", "Valve replace", "Leak test"] as Work[], 0.35), "Refilling"] as Work[],
        final: r() < (condition === "Ok" ? 0.04 : 0.3) ? "Repair needed" : "Ok",
      })),
    });
  }
  lines.sort((a, b) => EXT_TYPES.indexOf(a.type) - EXT_TYPES.indexOf(b.type));
  const refilled = picked && (age >= 2 || r() < 0.3);
  const dispatched = refilled && (age >= 4 || r() < 0.35);
  const delivered = dispatched && (age >= 9 || r() < 0.25);
  const checked = delivered;
  if (checked) for (const l of lines) l.handed = l.picked;
  const powderKg = lines.filter((l) => POWDER_TYPES.includes(l.type)).reduce((s, l) => s + l.capacity * l.picked, 0);
  const team = r() < 0.7;
  const sales = pick(["Pooja Sharma", "Rahul Mehra", "Demo Admin"]);
  return {
    id: "",
    srNo: 0,
    reqDate: daysAgo(age + (picked ? Math.floor(r() * 3) : 0)),
    salesBy: sales,
    receivedFrom,
    address: pick(AREAS),
    phone: `98${String(10000000 + Math.floor(r() * 89999999))}`,
    contactPerson,
    broughtBy: { by: team ? "team" : "client", name: team ? pick(TECHS) : null },
    salesNote: r() < 0.3 ? pick(["Gate pass security se lena", "Sirf 11 se 5 ke beech", "Purane tags bhi wapas lana"]) : null,
    lines,
    pickupPlan: picked ? daysAgo(age) : daysAgo([0, 0, -1, -1, 0][i] ?? 0),
    receiptDate: picked ? daysAgo(age) : null,
    pickupRemark: picked && lines.some((l) => l.picked < l.nos) ? "Ek cylinder client ke paas nahi mila" : null,
    refillingDate: refilled ? daysAgo(Math.max(0, age - 1 - Math.floor(r() * 2))) : null,
    powderUsed: refilled && powderKg > 0 ? { qty: Math.round(powderKg * 10) / 10, unit: "kg" } : null,
    technician: refilled ? pick(TECHS) : null,
    deliveryPlan: null,
    dispatchDate: dispatched ? (delivered ? daysAgo(Math.max(0, age - 3 - Math.floor(r() * 2))) : daysAgo(0)) : null,
    clientRep: dispatched ? (r() < 0.7 ? contactPerson : pick(["Security guard", "Store in-charge", "Admin office"])) : null,
    deliveryBy: dispatched ? pick(TECHS) : null,
    vehicle: dispatched ? pick(["Tempo DL-1L-0000", "Bike", "Van DL-2C-0000"]) : null,
    dispatchNote: null,
    deliveryCheckedAt: checked ? daysAgo(Math.max(0, age - 4)) : null,
    handoverCondition: checked ? (r() < 0.6 ? "Ok" : r() < 0.85 ? "Good" : "Other") : null,
    handoverOther: null,
    deliveryStatus: delivered ? "Delivered" : "Pending",
    createdBy: sales,
  };
})
  .map((x) => (x.handoverCondition === "Other" ? { ...x, handoverOther: "Seal tag missing" } : x))
  // planned delivery: dispatched → that date; serviced but not dispatched → tomorrow
  .map((x) => ({ ...x, deliveryPlan: x.dispatchDate ?? (x.refillingDate ? daysAgo(-1) : null) }))
  .sort((a, b) => a.reqDate.localeCompare(b.reqDate))
  .map((x, i) => ({ ...x, srNo: START_SR + i, id: String(START_SR + i) }))
  .sort((a, b) => b.srNo - a.srNo)
  // demo: give Ravi Kumar one pending pickup today, so the pickup checklist + photo can be tried
  .map((x, _i, all) => {
    const first = all.find((y) => !y.receiptDate && y.broughtBy.by === "team" && y.pickupPlan === daysAgo(0));
    return x === first ? { ...x, broughtBy: { by: "team" as const, name: "Ravi Kumar" } } : x;
  });

export const NEXT_SR = START_SR + RECORDS.length;

export const ACCESS: AccessRow[] = [
  { designation: "Admin", people: 1, field: true, register: true, editAfterDelivery: true, export: true },
  { designation: "Service manager", people: 2, field: true, register: true, editAfterDelivery: true, export: true },
  { designation: "Pickup / delivery staff", people: 6, field: true, register: false, editAfterDelivery: false, export: false },
  { designation: "Service technician", people: 6, field: false, register: false, editAfterDelivery: false, export: false },
  { designation: "Sales executive", people: 4, field: false, register: false, editAfterDelivery: false, export: false },
  { designation: "Accounts executive", people: 2, field: false, register: false, editAfterDelivery: false, export: true },
];

// ── helpers ──
/** cylinders actually with us (picked); before pickup = required */
export const totalCylinders = (x: RefillRecord) => x.lines.reduce((s, l) => s + (x.receiptDate ? l.picked : l.nos), 0);
export const requiredCylinders = (x: RefillRecord) => x.lines.reduce((s, l) => s + l.nos, 0);
export const shortPicked = (x: RefillRecord) => (x.receiptDate ? x.lines.reduce((s, l) => s + Math.max(0, l.nos - l.picked), 0) : 0);
export const notHanded = (x: RefillRecord) => (x.deliveryCheckedAt ? x.lines.reduce((s, l) => s + Math.max(0, l.picked - l.handed), 0) : 0);
export const allCylinders = (x: RefillRecord) => x.lines.flatMap((l) => l.cylinders);
/** Photo proof saved with the pickup / delivery submit (demo: fixed count; a few jobs have none = gap) */
export const proofPhotos = (x: RefillRecord, part: "pickup" | "delivery") => {
  const done = part === "pickup" ? !!x.receiptDate : !!x.deliveryCheckedAt;
  if (!done) return 0;
  const n = (x.srNo * (part === "pickup" ? 7 : 11)) % 9;
  return n === 0 ? 0 : (n % 3) + 1;
};
export const repairNeeded = (x: RefillRecord) => allCylinders(x).filter((c) => c.final === "Repair needed").length;
export const badReceived = (x: RefillRecord) => x.lines.filter((l) => l.condition !== "Ok").reduce((s, l) => s + l.nos, 0);
export const fmtCap = (l: { capacity: number; unit: CapUnit }) => `${l.capacity} ${l.unit === "kg" ? "kg" : "L"}`;
export const lineLabel = (l: RecordLine) => `${l.type} ${fmtCap(l)} × ${l.nos}`;

export type Stage = "requirement" | "picked" | "serviced" | "dispatched" | "delivered";
export const STAGES: Stage[] = ["requirement", "picked", "serviced", "dispatched", "delivered"];
export const STAGE: Record<Stage, { label: string; tone: "neutral" | "yellow" | "blue" | "green" | "red" }> = {
  requirement: { label: "Pickup pending", tone: "red" },
  picked: { label: "Service pending", tone: "yellow" },
  serviced: { label: "Ready for delivery", tone: "blue" },
  dispatched: { label: "Out for delivery", tone: "blue" },
  delivered: { label: "Delivered", tone: "green" },
};
export function stageOf(x: RefillRecord): Stage {
  if (x.deliveryStatus === "Delivered") return "delivered";
  if (x.dispatchDate) return "dispatched";
  if (x.refillingDate) return "serviced";
  if (x.receiptDate) return "picked";
  return "requirement";
}

export function daysBetween(a: string, b: string | Date) {
  return Math.round((new Date(b).getTime() - new Date(a).getTime()) / DAY);
}

/** Day filter for the Pickup & Delivery screens */
export const DAYS = [
  { key: "yesterday", label: "Previous day", offset: -1 },
  { key: "today", label: "Today", offset: 0 },
  { key: "tomorrow", label: "Tomorrow", offset: 1 },
] as const;
export type DayKey = (typeof DAYS)[number]["key"];
/** YYYY-MM-DD in IST for DEMO_TODAY + offset days */
export const dayISO = (offset: number) => new Date(DEMO_TODAY.getTime() + offset * DAY).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
export const isoDay = (iso: string) => new Date(iso).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
