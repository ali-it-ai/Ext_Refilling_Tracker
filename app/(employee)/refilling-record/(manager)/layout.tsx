import { redirect } from "next/navigation";
import { requireUser } from "@/lib/session";
import { FIELD_BASE } from "@/lib/refill-record/tabs";

/** Service Manager component — field staff never see these screens. */
export default async function ManagerLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  if (user.recordRole === "field") redirect(`${FIELD_BASE}/pickup`);
  return children;
}
