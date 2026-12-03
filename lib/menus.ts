/**
 * ALL menus, departments and module blurbs live here (single source).
 * `built: false` items open the "coming soon" page in this demo.
 * Icons are lucide names, resolved in components/icons.tsx.
 */

export type MenuItem = {
  key: string;
  label: string;
  href: string;
  icon: string;
  blurb?: string;
  built?: boolean;
  /** live count shown on department cards (demo numbers) */
  count?: string;
};

export type Department = {
  key: string;
  label: string;
  icon: string;
  purpose: string;
  items: MenuItem[];
};

export const MY_WORK: MenuItem[] = [
  { key: "today", label: "Today", href: "/today", icon: "sun", built: true },
  { key: "my-dashboard", label: "My dashboard", href: "/soon/my-dashboard", icon: "gauge" },
  { key: "kra", label: "KRA", href: "/soon/kra", icon: "target" },
  { key: "tasks", label: "Tasks", href: "/soon/tasks", icon: "list-checks" },
  { key: "attendance", label: "Attendance", href: "/soon/attendance", icon: "calendar-check" },
  { key: "leave", label: "Leave", href: "/soon/leave", icon: "plane" },
];

export const DEPARTMENTS: Department[] = [
  {
    key: "sales",
    label: "Sales",
    icon: "trending-up",
    purpose: "Leads, customers, quotations and renewals — sab ek jagah.",
    items: [
      { key: "crm", label: "CRM", href: "/soon/crm", icon: "users", blurb: "Leads, follow-ups, site visits", count: "18 open" },
      { key: "customers", label: "Customers", href: "/soon/customers", icon: "building-2", blurb: "Customer + site master" },
      { key: "renewals", label: "Renewals", href: "/soon/renewals", icon: "calendar-clock", blurb: "AMC / refill / NOC due", count: "9 due" },
      { key: "project-quotation", label: "Project Quotation", href: "/soon/project-quotation", icon: "file-text", blurb: "BOQ quotations with PDF" },
    ],
  },
  {
    key: "projects",
    label: "Projects",
    icon: "hard-hat",
    purpose: "Site work, crew sheets and handovers.",
    items: [
      { key: "projects", label: "Projects", href: "/soon/projects", icon: "hard-hat", blurb: "Sites, progress, P&L" },
      { key: "crew", label: "Crew sheet", href: "/soon/crew", icon: "clipboard-list", blurb: "Who worked where today" },
      { key: "handover", label: "Handover", href: "/soon/handover", icon: "badge-check", blurb: "Handover certificates" },
    ],
  },
  {
    key: "service",
    label: "Service",
    icon: "wrench",
    purpose: "Complaints, equipment, inspections and extinguisher refilling.",
    items: [
      {
        key: "refilling",
        label: "Refilling tracker",
        href: "/refilling",
        icon: "fire-extinguisher",
        blurb: "Extinguisher refilling — inward se bill tak",
        built: true,
        count: "42 pending",
      },
      { key: "complaints", label: "Complaints", href: "/soon/complaints", icon: "message-square-warning", blurb: "SLA timers and proof", count: "6 open" },
      { key: "assets", label: "Equipment", href: "/soon/assets", icon: "cylinder", blurb: "Equipment register" },
      { key: "inspections", label: "Site inspections", href: "/soon/inspections", icon: "clipboard-check", blurb: "Visits, QR, certificates" },
    ],
  },
  {
    key: "store",
    label: "Store",
    icon: "warehouse",
    purpose: "Stock, company assets and tools.",
    items: [
      { key: "stock", label: "Stock", href: "/soon/stock", icon: "boxes", blurb: "Balance, ledger, counts" },
      { key: "custody", label: "Company assets", href: "/soon/custody", icon: "key-round", blurb: "Who holds what" },
    ],
  },
  {
    key: "purchase",
    label: "Purchase",
    icon: "shopping-cart",
    purpose: "Requirements, vendors and the Item Master.",
    items: [
      { key: "purchase", label: "Purchase", href: "/soon/purchase", icon: "shopping-cart", blurb: "Requirements → PO" },
      { key: "prices", label: "Item Master", href: "/soon/prices", icon: "tags", blurb: "One item, one code" },
    ],
  },
  {
    key: "accounts",
    label: "Accounts",
    icon: "indian-rupee",
    purpose: "Collections, bills and receipts.",
    items: [{ key: "collections", label: "Collections", href: "/soon/collections", icon: "wallet", blurb: "Follow-ups, outstanding" }],
  },
  {
    key: "hr",
    label: "HR",
    icon: "users-round",
    purpose: "Team, attendance and payroll.",
    items: [
      { key: "team", label: "My Team", href: "/soon/team", icon: "users-round", blurb: "Your people" },
      { key: "payroll", label: "Payroll", href: "/soon/payroll", icon: "banknote", blurb: "Salary run, advances" },
    ],
  },
  {
    key: "admin",
    label: "Admin",
    icon: "shield",
    purpose: "Dashboards and the admin console.",
    items: [{ key: "dashboards", label: "Dashboards", href: "/soon/dashboards", icon: "layout-dashboard", blurb: "Department dashboards" }],
  },
];

export function findDepartment(key: string) {
  return DEPARTMENTS.find((d) => d.key === key);
}

export function findMenuItem(key: string): MenuItem | undefined {
  return [...MY_WORK, ...DEPARTMENTS.flatMap((d) => d.items)].find((i) => i.key === key);
}

/** Which department a path belongs to (for opening the right sidebar group) */
export function departmentForPath(path: string) {
  return DEPARTMENTS.find((d) => path.startsWith(`/d/${d.key}`) || d.items.some((i) => path.startsWith(i.href)))?.key;
}
