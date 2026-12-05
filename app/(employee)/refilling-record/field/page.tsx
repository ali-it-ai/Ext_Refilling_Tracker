import { redirect } from "next/navigation";
import { FIELD_BASE } from "@/lib/refill-record/tabs";

export default function FieldHome() {
  redirect(`${FIELD_BASE}/pickup`);
}
