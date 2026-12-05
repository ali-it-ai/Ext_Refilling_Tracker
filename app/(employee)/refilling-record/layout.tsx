import { redirect } from "next/navigation";
import { PageHeader } from "@/components/page";
import { RecordSwitch } from "@/components/refill-record/record-switch";
import { requireUser } from "@/lib/session";

export default async function RefillRecordLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  if (user.recordRole === "none") redirect("/no-access?m=refilling-record");
  const field = user.recordRole === "field";

  return (
    <>
      <PageHeader
        eyebrow={field ? `Namaste, ${user.name.split(" ")[0]}` : "Service · Module"}
        title={field ? "Pickup & Delivery" : "Refilling Record"}
        description={
          field
            ? "Aapke aaj ke pickup aur delivery. Jo cylinder mile / diye unpar tick karein aur condition chunein."
            : user.recordRole === "manager"
              ? "Service Manager — register me saari details. Pickup / delivery boys ki checklist dashboard par dikhti hai."
              : "Do hisse: Pickup & Delivery (field staff sirf tick karte hain) aur Service Manager (register me saari details)."
        }
      />
      <RecordSwitch role={user.recordRole} />
      {children}
    </>
  );
}
