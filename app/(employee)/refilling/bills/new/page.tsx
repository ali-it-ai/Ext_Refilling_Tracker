import type { Metadata } from "next";
import { PageHeader } from "@/components/page";
import { BillForm } from "@/components/refilling/bill-form";
import { todayIST } from "@/lib/format";
import { NEXT_SNO } from "@/lib/refilling/data";

export const metadata: Metadata = { title: "New bill · Refilling" };

export default function NewBillPage() {
  return (
    <>
      <PageHeader back={{ href: "/refilling/bills", label: "Bills" }} title="New bill" description="Challan / Invoice — paper slip jaisa hi form." />
      <BillForm sNo={NEXT_SNO} today={todayIST()} />
    </>
  );
}
