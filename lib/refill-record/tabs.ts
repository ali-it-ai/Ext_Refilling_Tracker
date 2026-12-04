import type { TabItem } from "@/components/section-tabs";

export const RECORD_BASE = "/refilling-record";

export const RECORD_TABS: TabItem[] = [
  { label: "Dashboard", href: RECORD_BASE, exact: true },
  { label: "Record Entry", href: `${RECORD_BASE}/entry` },
  { label: "All Records", href: `${RECORD_BASE}/records` },
  { label: "Module access", href: `${RECORD_BASE}/settings/access` },
  { label: "Settings", href: `${RECORD_BASE}/settings`, exclude: [`${RECORD_BASE}/settings/access`] },
  { label: "Import / Export", href: `${RECORD_BASE}/import-export` },
];
