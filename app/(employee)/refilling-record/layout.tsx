import { redirect } from "next/navigation";
import { Plus } from "lucide-react";
import { LinkButton } from "@/components/ui/button";
import { PageHeader } from "@/components/page";
import { SectionTabs } from "@/components/section-tabs";
import { RECORD_BASE, RECORD_TABS } from "@/lib/refill-record/tabs";
import { requireUser } from "@/lib/session";

export default async function RefillRecordLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  if (user.refillRole === "none") redirect("/no-access?m=refilling-record");

  return (
    <>
      <PageHeader
        eyebrow="Service · Module"
        title="Refilling Record"
        description="Register — 3 hisse: Pickup (Sales requirement + pickup checklist) → Service (service manager) → Delivery (dispatch + delivery checklist + status)."
      />
      <SectionTabs
        items={RECORD_TABS}
        max={8}
        action={
          <LinkButton href={`${RECORD_BASE}/pickup/new`} size="sm" aria-label="New requirement">
            <Plus /> <span className="hidden sm:inline">New requirement</span>
          </LinkButton>
        }
      />
      {children}
    </>
  );
}
