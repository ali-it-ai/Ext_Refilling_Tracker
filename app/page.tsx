import { redirect } from "next/navigation";
import { homeOf, requireUser } from "@/lib/session";

export default async function Home() {
  redirect(homeOf(await requireUser()));
}
