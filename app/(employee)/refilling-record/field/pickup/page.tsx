import type { Metadata } from "next";
import { FieldPage } from "@/components/refill-record/field-page";
import { flat } from "@/lib/url";

export const metadata: Metadata = { title: "Pickup · Pickup & Delivery" };

export default async function PickupPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <FieldPage kind="pickup" p={flat(await searchParams)} />;
}
