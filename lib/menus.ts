/**
 * Menus for this demo. Only the Refilling Tracker lives here —
 * every other module already exists in the main Fire Wala OS app.
 * Icons are lucide names, resolved in components/icons.tsx.
 */

export type MenuItem = {
  key: string;
  label: string;
  href: string;
  icon: string;
  blurb?: string;
  /** live count shown on department cards */
  count?: string;
};

export type Department = {
  key: string;
  label: string;
  icon: string;
  purpose: string;
  items: MenuItem[];
};

export const DEPARTMENTS: Department[] = [
  {
    key: "service",
    label: "Service",
    icon: "wrench",
    purpose: "Extinguisher refilling — pickup se delivery, bill aur register tak.",
    items: [
      {
        key: "refilling",
        label: "Refilling Tracker",
        href: "/refilling",
        icon: "fire-extinguisher",
        blurb: "Pickup → refilling → delivery → challan / invoice",
      },
      {
        key: "refilling-record",
        label: "Refilling Record",
        href: "/refilling-record",
        icon: "notebook-tabs",
        blurb: "Register — receipt se refilling aur handover tak har cylinder ka record",
      },
    ],
  },
];

export function findDepartment(key: string) {
  return DEPARTMENTS.find((d) => d.key === key);
}
