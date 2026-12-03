import { redirect } from "next/navigation";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/page";
import { SectionTabs, type TabItem } from "@/components/section-tabs";
import { LinkButton } from "@/components/ui/button";
import { requireUser } from "@/lib/session";

const TABS: TabItem[] = [
  { label: "Dashboard", href: "/refilling", exact: true },
  { label: "Bill (Challan / Invoice)", href: "/refilling/bills" },
  { label: "Photos", href: "/refilling/photos" },
  { label: "T&C Library", href: "/refilling/terms" },
  { label: "Module access", href: "/refilling/settings/access" },
  { label: "Settings", href: "/refilling/settings", exclude: ["/refilling/settings/access"] },
  { label: "Import / Export", href: "/refilling/import-export" },
];

export default async function RefillingLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  if (user.refillRole === "none") redirect("/no-access?m=refilling");
  const canEnter = user.refillRole === "entry" || user.refillRole === "manager";

  return (
    <>
      <PageHeader
        eyebrow="Service · Module"
        title="Extinguisher Refilling Tracker"
        description="Cylinder inward → refilling → delivery → challan / invoice. Sab ek jagah, photo proof ke saath."
      />
      <SectionTabs
        items={TABS}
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
