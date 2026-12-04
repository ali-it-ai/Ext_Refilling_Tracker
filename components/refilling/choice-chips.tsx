"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

/** Radio buttons styled as pills (big tap targets). "Other" opens a text box. */
export function ChoiceChips({ name, options, defaultValue, otherName, otherDefault }: { name: string; options: readonly string[]; defaultValue?: string; otherName?: string; otherDefault?: string }) {
  const [value, setValue] = useState(defaultValue ?? "");
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-1.5" role="radiogroup">
        {options.map((o) => (
          <label
            key={o}
            className={cn(
              "inline-flex min-h-10 cursor-pointer items-center rounded-full border px-3.5 text-sm font-medium transition-colors md:min-h-9",
              value === o ? "border-brand bg-brand text-white" : "bg-card hover:bg-accent",
            )}
          >
            <input type="radio" name={name} value={o} checked={value === o} onChange={() => setValue(o)} className="sr-only" />
            {o}
          </label>
        ))}
      </div>
      {value === "Other" && otherName && (
        <input
          name={otherName}
          defaultValue={otherDefault}
          placeholder="Other — likhiye"
          className="h-10 rounded-md border border-input bg-card px-3 text-sm outline-none focus:border-brand focus:ring-[3px] focus:ring-brand/20"
        />
      )}
    </div>
  );
}
