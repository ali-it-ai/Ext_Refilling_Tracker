import type { TabItem } from "@/components/section-tabs";

export const RECORD_BASE = "/refilling-record";

/** Who does what, shown as a small tag on each screen */
export const ROLE = {
  sales: "Sales",
  pickup: "Pickup person · phone",
  manager: "Service manager",
  delivery: "Delivery person · phone",
} as const;

export const RECORD_TABS: TabItem[] = [
  { label: "Dashboard", href: RECORD_BASE, exact: true },
  { label: "Pickup", href: `${RECORD_BASE}/pickup` },
  { label: "Service", href: `${RECORD_BASE}/service` },
  { label: "Delivery", href: `${RECORD_BASE}/delivery` },
  { label: "All Records", href: `${RECORD_BASE}/records` },
  { label: "Module access", href: `${RECORD_BASE}/settings/access` },
  { label: "Settings", href: `${RECORD_BASE}/settings`, exclude: [`${RECORD_BASE}/settings/access`] },
  { label: "Import / Export", href: `${RECORD_BASE}/import-export` },
];
