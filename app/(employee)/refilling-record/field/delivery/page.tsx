import type { Metadata } from "next";
import { FieldPage } from "@/components/refill-record/field-page";
import { flat } from "@/lib/url";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Delivery · Pickup & Delivery" };

export default async function DeliveryPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requireUser();
  return <FieldPage kind="delivery" p={flat(await searchParams)} me={user.recordRole === "field" ? user.name : undefined} />;
}
