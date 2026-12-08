import { Chip } from "@/components/filters";
import { EmptyState } from "@/components/page";
import { istDate } from "@/lib/format";
import { DAYS, HANDOVER_CONDITIONS, RECEIVED_CONDITIONS, fmtCap, proofPhotos, type DayKey } from "@/lib/refill-record/data";
import { fieldJobs } from "@/lib/refill-record/queries";
import { FIELD_BASE } from "@/lib/refill-record/tabs";
import { hrefWith, type Params } from "@/lib/url";
import { FieldJobCard, type FieldJob } from "./field-job";
import { RoleTag } from "./ui";

/** Pickup / Delivery list for one day — only what the field person needs, picked from the register */
/** `me` = logged-in pickup / delivery boy: he sees only his own jobs, no person filter. */
export function FieldPage({ kind, p, me }: { kind: "pickup" | "delivery"; p: Params; me?: string }) {
  const base = `${FIELD_BASE}/${kind}`;
  const day = (DAYS.some((d) => d.key === p.day) ? p.day : "today") as DayKey;
  const r = fieldJobs(kind, day, me ?? p.person);
  const jobs: FieldJob[] = r.rows.map((x) => ({
    id: x.id,
    srNo: x.srNo,
    client: x.receivedFrom,
    address: x.address,
    contact: kind === "pickup" ? x.contactPerson : (x.clientRep ?? x.contactPerson),
    phone: x.phone,
    person: r.name(x),
    note: kind === "pickup" ? x.salesNote : x.dispatchNote,
    lines: x.lines.map((l) => ({
      label: `${l.type} · ${fmtCap(l)}`,
      brand: l.brand,
      nos: kind === "pickup" ? l.nos : l.picked,
      condition: kind === "pickup" ? l.condition : (x.handoverCondition ?? "Ok"),
      ticked: kind === "pickup" ? l.picked : l.handed,
    })),
    done: r.done(x),
    photoCount: r.done(x) ? proofPhotos(x, kind) : 0,
    doneAt: kind === "pickup" ? (x.receiptDate ? istDate(x.receiptDate) : null) : x.deliveryCheckedAt ? istDate(x.deliveryCheckedAt) : null,
  }));
  const locked = day === "tomorrow" ? "Kal ka kaam — kal tick hoga" : undefined;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">
          {kind === "pickup" ? "Client ke paas jaa kar jo cylinder mile unpar tick karein aur condition chunein." : "Client ko jo cylinder diye unpar tick karein aur handover ki condition chunein. Tick hote hi service manager ke paas Delivered ho jayega."}
        </p>
        <RoleTag role={kind} />
      </div>

      <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
        {DAYS.map((d) => (
          <Chip key={d.key} href={hrefWith(base, p, { day: d.key === "today" ? undefined : d.key, person: undefined })} active={day === d.key} label={d.label} />
        ))}
      </div>
      {!me && r.people.length > 1 && (
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
          <Chip href={hrefWith(base, p, { person: undefined })} active={!p.person} label="Sab log" />
          {r.people.map((n) => (
            <Chip key={n} href={hrefWith(base, p, { person: n })} active={p.person === n} label={n} />
          ))}
        </div>
      )}

      <p className="text-sm text-muted-foreground">
        {istDate(r.iso)} · <b className="text-foreground">{jobs.length}</b> {kind === "pickup" ? "pickup" : "delivery"} · <b className="text-foreground">{r.doneCount}</b> ho gaye{me ? " · sirf aapke" : ""}
      </p>

      {jobs.length === 0 ? (
        <EmptyState title={`Is din koi ${kind === "pickup" ? "pickup" : "delivery"} nahi hai`} />
      ) : (
        <ul className="grid gap-3 lg:grid-cols-2">
          {jobs.map((j) => (
            <FieldJobCard key={j.id} job={j} kind={kind} conditions={kind === "pickup" ? RECEIVED_CONDITIONS : HANDOVER_CONDITIONS} locked={locked} />
          ))}
        </ul>
      )}
    </div>
  );
}
