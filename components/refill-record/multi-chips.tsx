"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

/** Checkbox group styled as pills — more than one can be ticked. Controlled. */
export function MultiChips({
  name,
  options,
  value,
  onChange,
  size = "md",
}: {
  name: string;
  options: readonly string[];
  value: string[];
  onChange: (next: string[]) => void;
  size?: "sm" | "md";
}) {
  return (
    <div className="flex flex-wrap gap-1.5" role="group">
      {options.map((o) => {
        const on = value.includes(o);
        return (
          <label
            key={o}
            className={cn(
              "inline-flex cursor-pointer items-center gap-1 rounded-full border font-medium transition-colors",
              size === "sm" ? "min-h-9 px-2.5 text-xs md:min-h-8" : "min-h-10 px-3.5 text-sm md:min-h-9",
              on ? "border-brand bg-brand-soft text-brand-text" : "bg-card hover:bg-accent",
            )}
          >
            <input
              type="checkbox"
              name={name}
              value={o}
              checked={on}
              onChange={() => onChange(on ? value.filter((v) => v !== o) : [...value, o])}
              className="sr-only"
            />
            {on && <Check className="size-3.5" />}
            {o}
          </label>
        );
      })}
    </div>
  );
}
