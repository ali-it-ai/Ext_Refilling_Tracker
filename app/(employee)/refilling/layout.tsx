import { redirect } from "next/navigation";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/page";
import { SectionTabs } from "@/components/section-tabs";
import { REFILL_TABS } from "@/lib/refilling/tabs";
import { LinkButton } from "@/components/ui/button";
import { requireUser } from "@/lib/session";

export default async function RefillingLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  if (user.refillRole === "none") redirect("/no-access?m=refilling");
  const canEnter = user.refillRole === "entry" || user.refillRole === "manager";

  return (
    <>
      <PageHeader
        eyebrow="Service · Module"
        title="Extinguisher Refilling Tracker"
        description="Pickup → refilling → delivery → challan / invoice. Sab ek jagah, signature aur photo proof ke saath."
      />
      <SectionTabs
        items={REFILL_TABS}
        action={
          canEnter ? (
            <LinkButton href="/refilling/bills/new" size="sm" aria-label="New bill">
              <Plus /> <span className="hidden sm:inline">New bill</span>
            </LinkButton>
          ) : undefined
        }
      />
      {children}
    </>
  );
}
