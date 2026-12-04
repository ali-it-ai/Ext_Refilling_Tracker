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

/** One type of cylinder received (4, 4.1, 4.2, 5) + per-cylinder service (9, 10, 12) */
export type RecordLine = {
  type: ExtType;
  capacity: number;
  unit: CapUnit;
  nos: number;
  condition: ReceivedCondition;
  cylinders: CylinderService[];
};

export type RefillRecord = {
  id: string;
  srNo: number;
  receiptDate: string; // 1
  receivedFrom: string; // 2
  contactPerson: string; // 3
  lines: RecordLine[]; // 4, 5
  broughtBy: { by: "team" | "client"; name: string | null }; // 6
  refillingDate: string | null; // 7
  powderUsed: { qty: number; unit: PowderUnit } | null; // 8
  technician: string | null; // 11
  dispatchDate: string | null; // 13
  clientRep: string | null; // 14
  handoverCondition: HandoverCondition | null; // 15
  handoverOther: string | null;
  deliveryStatus: DeliveryStatus; // 16
  createdBy: string;
};

export type AccessRow = { designation: string; people: number; level: "none" | "view" | "entry" | "manager"; editAfterDelivery: boolean; export: boolean };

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

export const RECORDS: RefillRecord[] = Array.from({ length: 96 }, (): RefillRecord => {
  const [receivedFrom, contactPerson] = pick(CLIENTS);
  const age = Math.floor(Math.pow(r(), 1.5) * 200);
  const used = new Set<ExtType>();
  const lines: RecordLine[] = [];
  for (let k = 0, n = 1 + Math.floor(r() * 3); k < n; k++) {
    const type = pick(EXT_TYPES);
    if (used.has(type)) continue;
    used.add(type);
    const [capacity, unit] = pick(CAPS[type]);
    const nos = 1 + Math.floor(r() * 6);
    const condition: ReceivedCondition = r() < 0.75 ? "Ok" : r() < 0.6 ? "Damaged" : "Leaking";
    lines.push({
      type,
      capacity,
      unit,
      nos,
      condition,
      cylinders: Array.from({ length: nos }, () => ({
        accessories: subset(ACCESSORIES, condition === "Ok" ? 0.12 : 0.4),
        work: ["Cleaning", ...subset(["Painting", "Valve replace", "Leak test"] as Work[], 0.35), "Refilling"] as Work[],
        final: r() < (condition === "Ok" ? 0.04 : 0.3) ? "Repair needed" : "Ok",
      })),
    });
  }
  lines.sort((a, b) => EXT_TYPES.indexOf(a.type) - EXT_TYPES.indexOf(b.type));
  const refilled = age >= 2 || r() < 0.3;
  const dispatched = refilled && (age >= 5 || r() < 0.35);
  const delivered = dispatched && (age >= 6 || r() < 0.5);
  const powderKg = lines.filter((l) => POWDER_TYPES.includes(l.type)).reduce((s, l) => s + l.capacity * l.nos, 0);
  const team = r() < 0.7;
  return {
    id: "",
    srNo: 0,
    receiptDate: daysAgo(age),
    receivedFrom,
    contactPerson,
    lines,
    broughtBy: { by: team ? "team" : "client", name: team ? pick(TECHS) : null },
    refillingDate: refilled ? daysAgo(Math.max(0, age - 1 - Math.floor(r() * 2))) : null,
    powderUsed: refilled && powderKg > 0 ? { qty: Math.round(powderKg * 10) / 10, unit: "kg" } : null,
    technician: refilled ? pick(TECHS) : null,
    dispatchDate: dispatched ? daysAgo(Math.max(0, age - 3 - Math.floor(r() * 2))) : null,
    clientRep: delivered ? (r() < 0.7 ? contactPerson : pick(["Security guard", "Store in-charge", "Admin office"])) : null,
    handoverCondition: delivered ? (r() < 0.6 ? "Ok" : r() < 0.85 ? "Good" : "Other") : null,
    handoverOther: null,
    deliveryStatus: delivered ? "Delivered" : "Pending",
    createdBy: pick(["Ravi Kumar", "Pooja Sharma", "Demo Admin"]),
  };
})
  .map((x) => (x.handoverCondition === "Other" ? { ...x, handoverOther: "Seal tag missing" } : x))
  .sort((a, b) => a.receiptDate.localeCompare(b.receiptDate))
  .map((x, i) => ({ ...x, srNo: START_SR + i, id: String(START_SR + i) }))
  .sort((a, b) => b.srNo - a.srNo);

export const NEXT_SR = START_SR + RECORDS.length;

export const ACCESS: AccessRow[] = [
  { designation: "Admin", people: 1, level: "manager", editAfterDelivery: true, export: true },
  { designation: "Service manager", people: 2, level: "manager", editAfterDelivery: true, export: true },
  { designation: "Store keeper", people: 1, level: "entry", editAfterDelivery: false, export: true },
  { designation: "Service technician", people: 6, level: "entry", editAfterDelivery: false, export: false },
  { designation: "Accounts executive", people: 2, level: "view", editAfterDelivery: false, export: true },
  { designation: "Sales executive", people: 4, level: "view", editAfterDelivery: false, export: false },
  { designation: "Site crew", people: 14, level: "none", editAfterDelivery: false, export: false },
];

// ── helpers ──
export const totalCylinders = (x: RefillRecord) => x.lines.reduce((s, l) => s + l.nos, 0);
export const allCylinders = (x: RefillRecord) => x.lines.flatMap((l) => l.cylinders);
export const repairNeeded = (x: RefillRecord) => allCylinders(x).filter((c) => c.final === "Repair needed").length;
export const badReceived = (x: RefillRecord) => x.lines.filter((l) => l.condition !== "Ok").reduce((s, l) => s + l.nos, 0);
export const fmtCap = (l: { capacity: number; unit: CapUnit }) => `${l.capacity} ${l.unit === "kg" ? "kg" : "L"}`;
export const lineLabel = (l: RecordLine) => `${l.type} ${fmtCap(l)} × ${l.nos}`;

export type Stage = "received" | "refilled" | "dispatched" | "delivered";
export const STAGE: Record<Stage, { label: string; tone: "neutral" | "yellow" | "blue" | "green" }> = {
  received: { label: "Received", tone: "neutral" },
  refilled: { label: "Refilled", tone: "yellow" },
  dispatched: { label: "Dispatched", tone: "blue" },
  delivered: { label: "Delivered", tone: "green" },
};
export function stageOf(x: RefillRecord): Stage {
  if (x.deliveryStatus === "Delivered") return "delivered";
  if (x.dispatchDate) return "dispatched";
  if (x.refillingDate) return "refilled";
  return "received";
}

export function daysBetween(a: string, b: string | Date) {
  return Math.round((new Date(b).getTime() - new Date(a).getTime()) / DAY);
}
