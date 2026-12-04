import type { Metadata } from "next";
import Link from "next/link";
import { Camera, MapPin, MapPinOff, Plus } from "lucide-react";
import { DeleteButton } from "@/components/crud";
import { ActiveFilters, Chip, SearchForm } from "@/components/filters";
import { EmptyState } from "@/components/page";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { istDateTime, num } from "@/lib/format";
import { BILLS, PHOTOS, PHOTO_STAGE, type PhotoStage } from "@/lib/refilling/data";
import { flat, hrefWith } from "@/lib/url";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Photos · Refilling" };

const BASE = "/refilling/photos";
const STAGE_TONE: Record<PhotoStage, "blue" | "yellow" | "green"> = { inward: "blue", refill: "yellow", delivery: "green" };
const STAGE_BG: Record<PhotoStage, string> = {
  inward: "linear-gradient(135deg,#dbeafe,#e0f2fe)",
  refill: "linear-gradient(135deg,#ffedd5,#fef3c7)",
  delivery: "linear-gradient(135deg,#dcfce7,#ccfbf1)",
};

export default async function PhotosPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const p = flat(await searchParams);
  const q = (p.q ?? "").toLowerCase();
  const base = PHOTOS.filter((ph) => (!q || [String(ph.sNo), ph.customer, ph.takenBy, ph.type].some((s) => s.toLowerCase().includes(q))) && (p.gps !== "missing" || !ph.gps));
  const counts = { all: base.length, inward: 0, refill: 0, delivery: 0 } as Record<string, number>;
  base.forEach((ph) => counts[ph.stage]++);
  const rows = p.stage ? base.filter((ph) => ph.stage === p.stage) : base;
  const noPhotoBills = BILLS.filter((b) => b.photos === 0).length;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <SearchForm base={BASE} params={p} placeholder="S. No., client, technician…" />
        <div className="flex items-center gap-3">
          <Link href="/refilling/bills?photos=missing" className="text-sm font-semibold text-danger hover:underline">
            {noPhotoBills} bills me photo missing →
          </Link>
          <label className={cn(buttonVariants({ size: "sm" }), "cursor-pointer")}>
            <Plus /> Add photo
            <input type="file" accept="image/*" capture="environment" multiple className="sr-only" />
          </label>
        </div>
      </div>
      <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
        <Chip href={hrefWith(BASE, p, { stage: undefined })} active={!p.stage} label="All" count={counts.all} />
        {(Object.keys(PHOTO_STAGE) as PhotoStage[]).map((s) => (
          <Chip key={s} href={hrefWith(BASE, p, { stage: s })} active={p.stage === s} label={PHOTO_STAGE[s]} count={counts[s]} />
        ))}
        <span className="mx-1 w-px shrink-0 bg-border" />
        <Chip href={hrefWith(BASE, p, { gps: p.gps ? undefined : "missing" })} active={p.gps === "missing"} label="GPS missing" tone="danger" count={PHOTOS.filter((x) => !x.gps).length} />
      </div>
      <ActiveFilters base={BASE} params={p} labels={{ q: (v) => `“${v}”`, stage: (v) => PHOTO_STAGE[v as PhotoStage] ?? v, gps: () => "GPS missing" }} />
      <p className="text-sm text-muted-foreground"><b className="text-foreground">{num(rows.length)}</b> photos</p>

      {rows.length === 0 ? (
        <EmptyState title="Koi photo nahi mili" />
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {rows.slice(0, 50).map((ph) => (
            <li key={ph.id} className="overflow-hidden rounded-xl border bg-card shadow-card">
              <div className="relative flex aspect-[4/3] items-center justify-center" style={{ background: STAGE_BG[ph.stage] }}>
                <Camera className="size-8 text-[#004890]/40" />
                <span className="absolute bottom-1.5 left-1.5 rounded bg-black/55 px-1.5 py-0.5 text-[0.65rem] font-medium text-white">
                  {istDateTime(ph.takenAt)}
                </span>
              </div>
              <div className="flex flex-col gap-1 p-3 text-sm">
                <div className="flex items-center justify-between gap-1">
                  <span className="flex min-w-0 items-center gap-1">
                    <span className="truncate font-semibold">S. No. {ph.sNo}</span>
                    {ph.gps ? <MapPin className="size-3.5 shrink-0 text-success" aria-label="GPS ok" /> : <MapPinOff className="size-3.5 shrink-0 text-danger" aria-label="GPS missing" />}
                  </span>
                  <DeleteButton what={`Photo (S. No. ${ph.sNo})`} iconOnly className="-mr-1.5 size-7" />
                </div>
                <span className="truncate text-xs text-muted-foreground">{ph.customer}</span>
                <Badge tone={STAGE_TONE[ph.stage]} className="self-start">{PHOTO_STAGE[ph.stage]}</Badge>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
