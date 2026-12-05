import { Smartphone, UserRound } from "lucide-react";
import type { ReactNode } from "react";
import type { RefillRecord } from "@/lib/refill-record/data";
import { ROLE } from "@/lib/refill-record/tabs";
import { cn } from "@/lib/utils";

/** "Ye screen kiske liye" tag */
export function RoleTag({ role }: { role: keyof typeof ROLE }) {
  const phone = role === "pickup" || role === "delivery";
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[0.7rem] font-semibold", phone ? "bg-warning-bg text-warning" : "bg-brand-soft text-brand-text")}>
      {phone ? <Smartphone className="size-3" /> : <UserRound className="size-3" />}
      {ROLE[role]}
    </span>
  );
}

/** Numbered card with title, role tag and optional hint */
export function Box({ n, title, role, hint, children, className, action }: { n?: string; title: string; role?: keyof typeof ROLE; hint?: string; children: ReactNode; className?: string; action?: ReactNode }) {
  return (
    <section className={cn("flex flex-col gap-4 rounded-xl border bg-card p-4 shadow-card sm:p-5", className)}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex items-start gap-3">
          {n && <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand text-xs font-bold text-white">{n}</span>}
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-bold uppercase tracking-wide">{title}</h2>
              {role && <RoleTag role={role} />}
            </div>
            {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
          </div>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

export function InfoRow({ label, value, bad }: { label: string; value?: ReactNode; bad?: boolean }) {
  return (
    <div className="flex justify-between gap-3 border-b border-dashed py-2 text-sm last:border-0">
      <span className="text-muted-foreground">{label}</span>
      <span className={cn("text-right font-medium", bad && "text-danger")}>{value || <span className="text-muted-foreground">—</span>}</span>
    </div>
  );
}

/** Client block every field person needs on the phone */
export function ClientCard({ x }: { x: RefillRecord }) {
  return (
    <div className="grid gap-x-8 sm:grid-cols-2">
      <InfoRow label="Client" value={x.receivedFrom} />
      <InfoRow label="Address" value={x.address} />
      <InfoRow label="Contact person" value={x.contactPerson} />
      <InfoRow label="Contact number" value={<a href={`tel:${x.phone}`} className="text-brand-text underline">{x.phone}</a>} />
    </div>
  );
}
