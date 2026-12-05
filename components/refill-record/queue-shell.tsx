import type { ReactNode } from "react";
import { Chip, Pager, SearchForm } from "@/components/filters";
import { EmptyState } from "@/components/page";
import { num } from "@/lib/format";
import { hrefWith, type Params } from "@/lib/url";
import { RoleTag } from "./ui";
import type { ROLE } from "@/lib/refill-record/tabs";

type View = { key: string; label: string; danger?: boolean };

/** Search + view chips + count + list + pager, shared by the Pickup / Service / Delivery tabs */
export function QueueShell({
  base,
  p,
  q,
  roles,
  intro,
  children,
}: {
  base: string;
  p: Params;
  q: { views: readonly View[]; view: string; counts: Record<string, number>; total: number; page: number; pages: number };
  roles: (keyof typeof ROLE)[];
  intro: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2 rounded-xl border bg-card px-4 py-3 text-sm shadow-card sm:flex-row sm:items-center sm:justify-between">
        <p className="text-muted-foreground">{intro}</p>
        <div className="flex flex-wrap gap-1.5">{roles.map((r) => <RoleTag key={r} role={r} />)}</div>
      </div>
      <SearchForm base={base} params={p} placeholder="Sr. No., client, address, type, brand, naam…" />
      <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
        {q.views.map((v, i) => (
          <Chip key={v.key} href={hrefWith(base, p, { view: i === 0 ? undefined : v.key, page: undefined })} active={q.view === v.key} label={v.label} count={q.counts[v.key]} tone={v.danger ? "danger" : undefined} />
        ))}
      </div>
      <p className="text-sm text-muted-foreground">
        <b className="text-foreground">{num(q.total)}</b> records
      </p>
      {q.total === 0 ? <EmptyState title="Is list me abhi kuch nahi hai" /> : children}
      <Pager base={base} params={p} page={q.page} pages={q.pages} />
    </div>
  );
}
