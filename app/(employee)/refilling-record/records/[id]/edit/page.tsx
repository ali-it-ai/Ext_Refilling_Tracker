import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/page";
import { RecordForm } from "@/components/refill-record/record-form";
import { todayIST } from "@/lib/format";
import { getRecord } from "@/lib/refill-record/queries";
import { RECORD_BASE } from "@/lib/refill-record/tabs";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const x = getRecord(id);
  return { title: x ? `Edit Sr. No. ${x.srNo} · Refilling Record` : "Edit record" };
}

export default async function EditRecordPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const x = getRecord(id);
  if (!x) notFound();
  return (
    <>
      <PageHeader back={{ href: `${RECORD_BASE}/records/${x.id}`, label: `Sr. No. ${x.srNo}` }} title={`Edit — Sr. No. ${x.srNo}`} description="Badlaav karke “Update record” dabaiye." />
      <RecordForm srNo={x.srNo} today={todayIST()} initial={x} />
    </>
  );
}
