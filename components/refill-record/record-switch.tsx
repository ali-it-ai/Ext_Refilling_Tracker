"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ClipboardCheck, Plus, UserCog } from "lucide-react";
import { SectionTabs } from "@/components/section-tabs";
import { LinkButton } from "@/components/ui/button";
import {
  FIELD_BASE,
  FIELD_TABS,
  MANAGER_TABS,
  RECORD_BASE,
} from "@/lib/refill-record/tabs";
import { cn } from "@/lib/utils";

/** The two components inside Refilling Record (admin sees both cards) + the tabs of the one that is open */
export function RecordSwitch({
  role,
}: {
  role: "none" | "field" | "manager" | "admin";
}) {
  const path = usePathname();
  const field =
    role === "field" || (role !== "manager" && path.startsWith(FIELD_BASE));
  const parts = [
    {
      href: `${FIELD_BASE}/pickup`,
      label: "Pickup & Delivery",
      sub: "Sirf checklist tick",
      icon: ClipboardCheck,
      on: field,
    },
    {
      href: RECORD_BASE,
      label: "Service Manager",
      sub: "Dashboard · Register · Records",
      icon: UserCog,
      on: !field,
    },
  ];
  return (
    <>
      {role === "admin" && (
        <div className="mb-4 grid grid-cols-2 gap-2 sm:max-w-xl">
          {parts.map((p) => (
            <Link
              key={p.label}
              href={p.href}
              className={cn(
                "flex items-center gap-3 rounded-xl border px-3 py-2.5 shadow-card transition-colors sm:px-4",
                p.on
                  ? "border-brand bg-brand text-white"
                  : "bg-card hover:border-brand",
              )}
            >
              <p.icon
                className={cn(
                  "size-5 shrink-0",
                  p.on ? "text-white" : "text-brand-text",
                )}
              />
              <span className="min-w-0">
                <span className="block text-sm font-bold">{p.label}</span>
                <span
                  className={cn(
                    "block truncate text-xs",
                    p.on ? "text-white/80" : "text-muted-foreground",
                  )}
                >
                  {p.sub}
                </span>
              </span>
            </Link>
          ))}
        </div>
      )}
      <SectionTabs
        items={field ? FIELD_TABS : MANAGER_TABS}
        action={
          field ? undefined : (
            <LinkButton
              href={`${RECORD_BASE}/register`}
              size="sm"
              aria-label="New entry"
            >
              <Plus /> <span className="hidden sm:inline">New entry</span>
            </LinkButton>
          )
        }
      />
    </>
  );
}
