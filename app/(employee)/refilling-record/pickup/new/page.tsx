import type { Metadata } from "next";
import { RequirementForm } from "@/components/refill-record/requirement-form";
import { todayIST } from "@/lib/format";
import { NEXT_SR } from "@/lib/refill-record/data";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "New requirement · Refilling Record" };

export default async function NewRequirementPage() {
  const user = await requireUser();
  return <RequirementForm srNo={NEXT_SR} today={todayIST()} me={user.name} />;
}
