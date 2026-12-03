"use client";

import { useEffect, useRef, useState } from "react";
import { Eraser } from "lucide-react";

/** Finger / mouse signature. The PNG goes into a hidden input with the given name. */
export function SignaturePad({ name, label }: { name: string; label: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const [value, setValue] = useState("");

  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    const ratio = window.devicePixelRatio || 1;
    c.width = c.offsetWidth * ratio;
    c.height = c.offsetHeight * ratio;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    ctx.scale(ratio, ratio);
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#0f172a";
  }, []);

  const pos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold">{label}</span>
        {value && (
          <button
            type="button"
            className="flex items-center gap-1 text-xs font-semibold text-muted-foreground hover:text-foreground"
            onClick={() => {
              const c = canvas.current;
              c?.getContext("2d")?.clearRect(0, 0, c.width, c.height);
              setValue("");
            }}
          >
            <Eraser className="size-3.5" /> Clear
          </button>
        )}
      </div>
      <div className="relative">
        <canvas
          ref={canvas}
          aria-label={label}
          className="h-24 w-full touch-none rounded-md border border-dashed border-input bg-white"
          onPointerDown={(e) => {
            drawing.current = true;
            e.currentTarget.setPointerCapture(e.pointerId);
            const ctx = e.currentTarget.getContext("2d");
            const p = pos(e);
            ctx?.beginPath();
            ctx?.moveTo(p.x, p.y);
          }}
          onPointerMove={(e) => {
            if (!drawing.current) return;
            const ctx = e.currentTarget.getContext("2d");
            const p = pos(e);
            ctx?.lineTo(p.x, p.y);
            ctx?.stroke();
          }}
          onPointerUp={(e) => {
            drawing.current = false;
            setValue(e.currentTarget.toDataURL("image/png"));
          }}
        />
        {!value && <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-xs text-muted-foreground">Yahan sign karwaiye</span>}
      </div>
      <input type="hidden" name={name} value={value} />
    </div>
  );
}
