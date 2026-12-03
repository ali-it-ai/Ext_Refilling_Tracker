import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * DEMO placeholder logo (not the registered mark).
 * To use the real logo later, drop it at public/brand/logo.png and swap the <Image> src.
 * Rule: the logo always sits on a white rounded box and is never recoloured.
 */
export function Logo({ compact = false, className }: { compact?: boolean; className?: string }) {
  return (
    <div className={cn("flex items-center gap-2 rounded-xl bg-white px-3 py-2 shadow-card ring-1 ring-black/5", className)}>
      <Image src="/brand/flame.svg" alt="" width={compact ? 26 : 34} height={compact ? 26 : 34} priority />
      <div className="leading-none">
        {!compact && <p className="text-[0.6rem] font-semibold tracking-wide text-[#556375]">MSD Engineering</p>}
        <p className={cn("font-extrabold tracking-tight text-[#004890]", compact ? "text-sm" : "text-lg")}>
          THE FIRE WALA<sup className="text-[0.5em]">®</sup>
        </p>
        {!compact && <p className="mt-0.5 text-[0.55rem] font-medium text-[#8a8d8f]">ISO Certified : 9001:2015</p>}
      </div>
    </div>
  );
}
