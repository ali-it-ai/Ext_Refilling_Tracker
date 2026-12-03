"use client";

import { useEffect, useRef, useState } from "react";
import { ALargeSmall, Check } from "lucide-react";
import { DISPLAY_COOKIE, DISPLAY_OPTIONS, type Display } from "@/lib/display";
import { cn } from "@/lib/utils";

const ROWS: { key: keyof Display; label: string }[] = [
  { key: "size", label: "Text size" },
  { key: "width", label: "Page width" },
  { key: "theme", label: "Theme" },
  { key: "accent", label: "Accent" },
  { key: "bg", label: "Background" },
];

function applyDisplay(next: Display, key: keyof Display) {
  document.documentElement.dataset[key] = next[key];
  document.cookie = `${DISPLAY_COOKIE}=${encodeURIComponent(JSON.stringify(next))}; path=/; max-age=31536000; samesite=lax`;
}

/** "Aa" button — display settings saved in the tfw_display cookie, applied as data-* on <html>. */
export function DisplayMenu({ initial }: { initial: Display }) {
  const [d, setD] = useState(initial);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const close = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  function set<K extends keyof Display>(key: K, value: Display[K]) {
    const next = { ...d, [key]: value };
    setD(next);
    applyDisplay(next, key);
  }

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex size-10 items-center justify-center rounded-full text-muted-foreground hover:bg-accent hover:text-foreground"
        aria-label="Display settings"
        aria-expanded={open}
      >
        <ALargeSmall className="size-5" />
      </button>
      {open && (
        <div className="absolute right-0 z-50 mt-2 w-[min(22rem,calc(100vw-2rem))] rounded-xl border bg-card p-4 shadow-raised">
          <p className="mb-3 font-bold">Display</p>
          <div className="flex flex-col gap-4">
            {ROWS.map((row) => (
              <div key={row.key}>
                <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{row.label}</p>
                <div className="flex flex-wrap gap-1.5">
                  {DISPLAY_OPTIONS[row.key].map((o) => {
                    const active = d[row.key] === o.value;
                    const swatch = "swatch" in o ? o.swatch : undefined;
                    return (
                      <button
                        key={o.value}
                        type="button"
                        onClick={() => set(row.key, o.value as Display[typeof row.key])}
                        className={cn(
                          "flex min-h-9 items-center gap-1.5 rounded-full border px-3 text-sm font-medium",
                          active ? "border-brand bg-brand-soft text-brand-text" : "hover:bg-accent",
                        )}
                        aria-pressed={active}
                      >
                        {swatch && <span className="size-3.5 rounded-full ring-1 ring-black/10" style={{ background: swatch }} />}
                        {o.label}
                        {active && <Check className="size-3.5" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
