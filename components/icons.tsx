import {
  BadgeCheck, Banknote, Boxes, Building2, CalendarCheck, CalendarClock, CircleHelp, ClipboardCheck, ClipboardList,
  Cylinder, FileText, FireExtinguisher, Gauge, HardHat, IndianRupee, KeyRound, LayoutDashboard, ListChecks,
  MessageSquareWarning, Plane, Shield, ShoppingCart, Sun, Tags, Target, TrendingUp, Users, UsersRound, Wallet,
  Warehouse, Wrench, type LucideIcon,
} from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  "badge-check": BadgeCheck, banknote: Banknote, boxes: Boxes, "building-2": Building2,
  "calendar-check": CalendarCheck, "calendar-clock": CalendarClock, "clipboard-check": ClipboardCheck,
  "clipboard-list": ClipboardList, cylinder: Cylinder, "file-text": FileText, "fire-extinguisher": FireExtinguisher,
  gauge: Gauge, "hard-hat": HardHat, "indian-rupee": IndianRupee, "key-round": KeyRound,
  "layout-dashboard": LayoutDashboard, "list-checks": ListChecks, "message-square-warning": MessageSquareWarning,
  plane: Plane, shield: Shield, "shopping-cart": ShoppingCart, sun: Sun, tags: Tags, target: Target,
  "trending-up": TrendingUp, users: Users, "users-round": UsersRound, wallet: Wallet, warehouse: Warehouse,
  wrench: Wrench,
};

export function Icon({ name, className }: { name: string; className?: string }) {
  const C = ICONS[name] ?? CircleHelp;
  return <C className={className} aria-hidden />;
}
