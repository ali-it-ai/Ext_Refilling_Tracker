import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/page";
import { BillForm } from "@/components/refilling/bill-form";
import { todayIST } from "@/lib/format";
import { getBill } from "@/lib/refilling/queries";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const b = getBill(id);
  return { title: b ? `Edit S. No. ${b.sNo}` : "Edit bill" };
}

export default async function EditBillPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const b = getBill(id);
  if (!b) notFound();
  return (
    <>
      <PageHeader back={{ href: `/refilling/bills/${b.id}`, label: `S. No. ${b.sNo}` }} title={`Edit bill — S. No. ${b.sNo}`} description="Badlaav karke “Update bill” dabaiye. Signature dobara lene ho toh pad par sign karwaiye." />
      <BillForm sNo={b.sNo} today={todayIST()} initial={b} />
    </>
  );
}
