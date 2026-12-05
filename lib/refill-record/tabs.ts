import type { TabItem } from "@/components/section-tabs";

export const RECORD_BASE = "/refilling-record";
export const FIELD_BASE = `${RECORD_BASE}/field`;

/** Who does what, shown as a small tag on each screen */
export const ROLE = {
  manager: "Service manager",
  pickup: "Pickup person · phone",
  delivery: "Delivery person · phone",
} as const;

/** Component 1 — Pickup & Delivery (field staff, tick only) */
export const FIELD_TABS: TabItem[] = [
  { label: "Pickup", href: `${FIELD_BASE}/pickup` },
  { label: "Delivery", href: `${FIELD_BASE}/delivery` },
];

/** Component 2 — Service Manager */
export const MANAGER_TABS: TabItem[] = [
  { label: "Dashboard", href: RECORD_BASE, exact: true },
  { label: "Register", href: `${RECORD_BASE}/register` },
  { label: "All Records", href: `${RECORD_BASE}/records` },
  { label: "Module access", href: `${RECORD_BASE}/settings/access` },
  { label: "Settings", href: `${RECORD_BASE}/settings`, exclude: [`${RECORD_BASE}/settings/access`] },
  { label: "Import / Export", href: `${RECORD_BASE}/import-export` },
];

/** Both, for the phone "More" sheet */
export const RECORD_TABS: TabItem[] = [...FIELD_TABS.map((t) => ({ ...t, label: `${t.label} (field)` })), ...MANAGER_TABS];
