import type { TabItem } from "@/components/section-tabs";

export const REFILL_TABS: TabItem[] = [
  { label: "Dashboard", href: "/refilling", exact: true },
  { label: "Bill (Challan / Invoice)", href: "/refilling/bills" },
  { label: "Photos", href: "/refilling/photos" },
  { label: "T&C Library", href: "/refilling/terms" },
  { label: "Module access", href: "/refilling/settings/access" },
  { label: "Settings", href: "/refilling/settings", exclude: ["/refilling/settings/access"] },
  { label: "Import / Export", href: "/refilling/import-export" },
];
