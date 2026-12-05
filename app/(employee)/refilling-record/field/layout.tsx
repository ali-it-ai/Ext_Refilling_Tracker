import { redirect } from "next/navigation";
import { requireUser } from "@/lib/session";
import { RECORD_BASE } from "@/lib/refill-record/tabs";

/** Pickup & Delivery component — the service manager watches it from the dashboard instead. */
export default async function FieldLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  if (user.recordRole === "manager") redirect(`${RECORD_BASE}?show=pickup#field`);
  return children;
}
