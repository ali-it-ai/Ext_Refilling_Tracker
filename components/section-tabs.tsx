"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type TabItem = {
  label: string;
  href: string;
  /** exact: only this path; default: path or any sub-path */
  exact?: boolean;
  /** sub-paths that should NOT light this tab (e.g. /settings/access) */
  exclude?: string[];
};

function isActive(path: string, t: TabItem) {
  if (t.exclude?.some((x) => path.startsWith(x))) return false;
  return t.exact ? path === t.href : path === t.href || path.startsWith(t.href + "/");
}

/** Module top tab bar: underline tabs + "More ▾" + primary action on the right. */
export function SectionTabs({ items, max = 7, action }: { items: TabItem[]; max?: number; action?: ReactNode }) {
  const path = usePathname();
  const visible = items.slice(0, max);
  const more = items.slice(max);
  const moreActive = more.find((t) => isActive(path, t));

  return (
    <div className="mb-5 flex items-end gap-3 border-b">
      <nav className="no-scrollbar -mb-px flex min-w-0 flex-1 overflow-x-auto" aria-label="Module sections">
        {visible.map((t) => {
          const active = isActive(path, t);
          return (
            <Link
              key={t.href}
              href={t.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "shrink-0 border-b-2 px-3 py-2.5 text-sm font-semibold whitespace-nowrap transition-colors",
                active ? "border-brand text-brand-text" : "border-transparent text-muted-foreground hover:border-border hover:text-foreground",
              )}
            >
              {t.label}
            </Link>
          );
        })}
        {more.length > 0 && (
          <details className="relative shrink-0">
            <summary
              className={cn(
                "flex cursor-pointer list-none items-center gap-1 border-b-2 px-3 py-2.5 text-sm font-semibold",
                moreActive ? "border-brand text-brand-text" : "border-transparent text-muted-foreground hover:text-foreground",
              )}
            >
              {moreActive ? moreActive.label : "More"} <ChevronDown className="size-4" />
            </summary>
            <div className="absolute left-0 z-30 mt-1 min-w-44 rounded-lg border bg-card p-1 shadow-raised">
              {more.map((t) => (
                <Link key={t.href} href={t.href} className="block rounded-md px-3 py-2 text-sm hover:bg-accent">
                  {t.label}
                </Link>
              ))}
            </div>
          </details>
        )}
      </nav>
      {action && <div className="mb-2 shrink-0">{action}</div>}
    </div>
  );
}
