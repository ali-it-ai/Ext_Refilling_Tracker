import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Logo } from "@/components/logo";
import { DEMO_LOGINS, PERSONA_LABEL, getUser, homeOf, userOf } from "@/lib/session";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Login" };

const WHAT = {
  admin: "Sab kuch — Refilling Tracker + Refilling Record (dono components)",
  manager: "Refilling Record → Service Manager: Dashboard, Register, All Records, Settings",
  pickup: "Refilling Record → Pickup & Delivery: sirf apne kaam, sirf tick",
} as const;

export default async function LoginPage() {
  const u = await getUser();
  if (u) redirect(homeOf(u));
  return (
    <main className="flex min-h-dvh items-center justify-center bg-background px-4 py-10">
      <div className="flex w-full max-w-md flex-col gap-5">
        <div className="flex justify-center">
          <Logo />
        </div>
        <section className="rounded-xl border bg-card p-5 shadow-card sm:p-6">
          <h1 className="text-xl font-bold">Login</h1>
          <p className="mb-4 text-sm text-muted-foreground">The Fire Wala OS — Service</p>
          <LoginForm />
        </section>
        <section className="rounded-xl border border-dashed border-warning/50 bg-warning-bg p-4 text-sm">
          <p className="mb-2 font-bold text-warning">Demo IDs (sirf dekhne ke liye)</p>
          <ul className="flex flex-col gap-2.5">
            {DEMO_LOGINS.map((l) => (
              <li key={l.id}>
                <p className="font-semibold">
                  {PERSONA_LABEL[l.persona]} <span className="font-normal text-muted-foreground">· {userOf(l.persona).name}</span>
                </p>
                <p className="font-mono text-xs">
                  ID <b>{l.id}</b> · Password <b>{l.password}</b>
                </p>
                <p className="text-xs text-muted-foreground">{WHAT[l.persona]}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
