import type { Metadata } from "next";
import { RegisterForm } from "@/components/refill-record/register-form";
import { todayIST } from "@/lib/format";
import { NEXT_SR } from "@/lib/refill-record/data";

export const metadata: Metadata = { title: "Register · Refilling Record" };

export default function RegisterPage() {
  return <RegisterForm srNo={NEXT_SR} today={todayIST()} />;
}
