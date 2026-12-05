import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/icons";
import { menuFor } from "@/lib/menus";
import { requireUser } from "@/lib/session";

export async function generateMetadata({ params }: { params: Promise<{ dept: string }> }): Promise<Metadata> {
  const { dept } = await params;
  const user = await requireUser();
  return { title: menuFor({ tracker: user.refillRole !== "none", record: user.recordRole }).find((d) => d.key === dept)?.label ?? "Department" };
}

export default async function DepartmentPage({ params }: { params: Promise<{ dept: string }> }) {
  const { dept } = await params;
  const user = await requireUser();
  const d = menuFor({ tracker: user.refillRole !== "none", record: user.recordRole }).find((x) => x.key === dept);
  if (!d) notFound();
  return (
    <>
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Department</p>
      <h1 className="text-2xl font-bold tracking-tight">{d.label}</h1>
      <p className="mt-1 mb-6 text-sm text-muted-foreground">{d.purpose}</p>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {d.items.map((m) => (
          <Link key={m.key} href={m.href} className="group flex flex-col gap-3 rounded-xl border bg-card p-4 shadow-card transition hover:border-brand/40 hover:shadow-raised sm:p-5">
            <div className="flex items-start justify-between gap-2">
              <span className="flex size-11 items-center justify-center rounded-lg bg-brand-soft text-brand-text">
                <Icon name={m.icon} className="size-5" />
              </span>
              {m.count && <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold text-muted-foreground">{m.count}</span>}
            </div>
            <div>
              <p className="font-bold">{m.label}</p>
              <p className="text-sm text-muted-foreground">{m.blurb}</p>
            </div>
            <p className="mt-auto text-sm font-semibold text-brand-text group-hover:underline">Open →</p>
          </Link>
        ))}
        <div className="flex items-center justify-center rounded-xl border border-dashed p-5 text-sm text-muted-foreground">
          Department dashboard — coming
        </div>
      </div>
    </>
  );
}
