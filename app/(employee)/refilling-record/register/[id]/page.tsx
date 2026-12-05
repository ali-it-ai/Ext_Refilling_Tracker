import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/page";
import { RegisterForm } from "@/components/refill-record/register-form";
import { todayIST } from "@/lib/format";
import { getRecord } from "@/lib/refill-record/queries";
import { RECORD_BASE } from "@/lib/refill-record/tabs";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const x = getRecord(id);
  return { title: x ? `Edit Sr. No. ${x.srNo} · Register` : "Register" };
}

export default async function EditRegisterPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const x = getRecord(id);
  if (!x) notFound();
  return (
    <>
      <PageHeader back={{ href: `${RECORD_BASE}/records/${x.id}`, label: `Sr. No. ${x.srNo}` }} title={`Register — Sr. No. ${x.srNo}`} description="Badlaav karke “Update entry” dabaiye." />
      <RegisterForm srNo={x.srNo} today={todayIST()} initial={x} />
    </>
  );
}
