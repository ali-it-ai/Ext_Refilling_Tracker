import { CircleHelp, ClipboardCheck, FireExtinguisher, NotebookTabs, Wrench, type LucideIcon } from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  "fire-extinguisher": FireExtinguisher,
  wrench: Wrench,
  "notebook-tabs": NotebookTabs,
  "clipboard-check": ClipboardCheck,
};

export function Icon({ name, className }: { name: string; className?: string }) {
  const C = ICONS[name] ?? CircleHelp;
  return <C className={className} aria-hidden />;
}
