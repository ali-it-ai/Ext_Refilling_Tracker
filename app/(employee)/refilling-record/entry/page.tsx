import type { Metadata } from "next";
import { RecordForm } from "@/components/refill-record/record-form";
import { todayIST } from "@/lib/format";
import { NEXT_SR } from "@/lib/refill-record/data";

export const metadata: Metadata = { title: "Record Entry · Refilling Record" };

export default function RecordEntryPage() {
  return <RecordForm srNo={NEXT_SR} today={todayIST()} />;
}
