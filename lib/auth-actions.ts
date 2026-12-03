"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { demoLogin, SESSION_COOKIE } from "@/lib/session";

export type SignInState = { error?: string };

export async function signIn(_prev: SignInState, form: FormData): Promise<SignInState> {
  const user = demoLogin(String(form.get("loginId") ?? ""), String(form.get("password") ?? ""));
  if (!user) return { error: "Login ID ya password galat hai." };
  const jar = await cookies();
  jar.set(SESSION_COOKIE, user.loginId, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
  const next = String(form.get("next") ?? "");
  redirect(next.startsWith("/") && !next.startsWith("//") ? next : "/today");
}

export async function signOut() {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
  redirect("/sign-in");
}
