import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/page";
import { RequirementForm } from "@/components/refill-record/requirement-form";
import { todayIST } from "@/lib/format";
import { getRecord } from "@/lib/refill-record/queries";
import { RECORD_BASE } from "@/lib/refill-record/tabs";
import { requireUser } from "@/lib/session";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const x = getRecord(id);
  return { title: x ? `Edit requirement Sr. No. ${x.srNo}` : "Edit requirement" };
}

export default async function EditRequirementPage({ params }: { params: Promise<{ id: string }> }) {
  const [{ id }, user] = await Promise.all([params, requireUser()]);
  const x = getRecord(id);
  if (!x) notFound();
  return (
    <>
      <PageHeader back={{ href: `${RECORD_BASE}/pickup/${x.id}`, label: `Sr. No. ${x.srNo}` }} title={`Edit requirement — Sr. No. ${x.srNo}`} description={x.receiptDate ? "Pickup ho chuka hai — ab badlaav service manager Service me karega." : "Badlaav karke “Update requirement” dabaiye."} />
      <RequirementForm srNo={x.srNo} today={todayIST()} me={user.name} initial={x} />
    </>
  );
}
