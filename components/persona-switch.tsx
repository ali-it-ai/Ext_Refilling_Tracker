"use client";

import { Eye } from "lucide-react";
import { cn } from "@/lib/utils";

type Option = { key: string; label: string; home: string };

/** Demo only — "kis ki nazar se dekhein". Not part of the real app (there login decides this). */
export function PersonaSwitch({ current, options }: { current: string; options: Option[] }) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-b border-dashed border-warning/40 bg-warning-bg px-4 py-2 text-sm sm:px-6">
      <span className="flex items-center gap-1.5 font-semibold text-warning">
        <Eye className="size-4" /> Demo · kis ki nazar se dekhein:
      </span>
      <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Demo user">
        {options.map((o) => (
          <button
            key={o.key}
            type="button"
            role="radio"
            aria-checked={o.key === current}
            onClick={() => {
              document.cookie = `tfw_demo_as=${o.key}; path=/; max-age=31536000; samesite=lax`;
              window.location.href = o.home;
            }}
            className={cn(
              "min-h-8 rounded-full border px-3 text-xs font-semibold",
              o.key === current ? "border-brand bg-brand text-white" : "border-warning/40 bg-card text-foreground hover:border-brand",
            )}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}
