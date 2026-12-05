"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { DEMO_LOGINS, PERSONA_COOKIE, homeOf, userOf } from "@/lib/session";

export async function login(_: string | null, form: FormData): Promise<string | null> {
  const id = String(form.get("id") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  const hit = DEMO_LOGINS.find((l) => l.id === id && l.password === password);
  if (!hit) return "ID ya password galat hai.";
  (await cookies()).set(PERSONA_COOKIE, hit.persona, { path: "/", httpOnly: true, sameSite: "lax", maxAge: 60 * 60 * 24 * 30 });
  redirect(homeOf(userOf(hit.persona)));
}

export async function logout() {
  (await cookies()).delete(PERSONA_COOKIE);
  redirect("/login");
}
