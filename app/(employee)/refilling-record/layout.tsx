import { redirect } from "next/navigation";
import { PageHeader } from "@/components/page";
import { RecordSwitch } from "@/components/refill-record/record-switch";
import { requireUser } from "@/lib/session";

export default async function RefillRecordLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  if (user.refillRole === "none") redirect("/no-access?m=refilling-record");

  return (
    <>
      <PageHeader
        eyebrow="Service · Module"
        title="Refilling Record"
        description="Do hisse: Pickup & Delivery (field staff sirf tick karte hain) aur Service Manager (register me saari details)."
      />
      <RecordSwitch />
      {children}
    </>
  );
}
