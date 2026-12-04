import { redirect } from "next/navigation";
import { PageHeader } from "@/components/page";
import { SectionTabs } from "@/components/section-tabs";
import { RECORD_TABS } from "@/lib/refill-record/tabs";
import { requireUser } from "@/lib/session";

export default async function RefillRecordLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  if (user.refillRole === "none") redirect("/no-access?m=refilling-record");

  return (
    <>
      <PageHeader
        eyebrow="Service · Module"
        title="Refilling Record"
        description="Register — client se cylinder lene se le kar refilling / service aur wapas handover tak, har cylinder ka record."
      />
      <SectionTabs items={RECORD_TABS} />
      {children}
    </>
  );
}
