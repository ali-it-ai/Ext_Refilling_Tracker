import { cookies } from "next/headers";
import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { AppHeader } from "@/components/app-header";
import { MobileNav, SideNav } from "@/components/app-nav";
import { DISPLAY_COOKIE, parseDisplay } from "@/lib/display";
import { PersonaSwitch } from "@/components/persona-switch";
import { PERSONAS, PERSONA_LABEL, homeOf, requireUser, type CurrentUser } from "@/lib/session";
import { BILLS } from "@/lib/refilling/data";

export default async function EmployeeLayout({ children }: { children: React.ReactNode }) {
  const [user, jar] = await Promise.all([requireUser(), cookies()]);
  const display = parseDisplay(jar.get(DISPLAY_COOKIE)?.value);
  const lang = jar.get("tfw_lang")?.value === "hi" ? "hi" : "en";
  const sideW = Math.min(404, Math.max(260, Number(jar.get("side_w")?.value) || 280));
  const tracker = user.refillRole !== "none";
  const overdue = tracker ? BILLS.filter((b) => b.status === "overdue").length : 0;
  const homes = Object.fromEntries(PERSONAS.map((k) => [k, homeOf({ refillRole: k === "admin" ? "manager" : "none", recordRole: k === "pickup" ? "field" : k === "manager" ? "manager" : "admin" } as CurrentUser)]));

  return (
    <div className="flex min-h-dvh">
      <SideNav userName={user.name} designation={user.designation} initialWidth={sideW} access={{ tracker, record: user.recordRole }} home={homeOf(user)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <PersonaSwitch current={user.persona} options={PERSONAS.map((k) => ({ key: k, label: PERSONA_LABEL[k], home: homes[k] }))} />
        <AppHeader user={user} display={display} lang={lang} home={homeOf(user)} tracker={tracker} />
        {overdue > 0 && (
          <Link
            href="/refilling/bills?status=overdue"
            className="flex items-center gap-2 bg-danger-bg px-4 py-2 text-sm font-semibold text-danger sm:px-6"
          >
            <AlertTriangle className="size-4 shrink-0" />
            {overdue} refilling bills ka payment overdue — follow-up karein →
          </Link>
        )}
        <main className="flex-1 px-4 pt-5 pb-28 sm:px-6 lg:pb-10">
          <div className="page-shell">{children}</div>
        </main>
      </div>
      <MobileNav access={{ tracker, record: user.recordRole }} />
    </div>
  );
}
