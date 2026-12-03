import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const SESSION_COOKIE = "demo_session";

/** Demo user — dummy data only. Real app: Supabase Auth + RLS. */
export type CurrentUser = {
  loginId: string;
  name: string;
  code: string;
  designation: string;
  isAdmin: boolean;
  /** Refilling module access level */
  refillRole: "none" | "view" | "entry" | "manager";
  seeRates: boolean;
};

const DEMO_USERS: Record<string, CurrentUser> = {
  admin: { loginId: "admin", name: "Demo Admin", code: "TFW-001", designation: "Admin", isAdmin: true, refillRole: "manager", seeRates: true },
  store: { loginId: "store", name: "Ravi Kumar", code: "TFW-014", designation: "Store keeper", isAdmin: false, refillRole: "entry", seeRates: false },
};

export async function getUser(): Promise<CurrentUser | null> {
  const jar = await cookies();
  const id = jar.get(SESSION_COOKIE)?.value;
  return (id && DEMO_USERS[id]) || null;
}

export async function requireUser(): Promise<CurrentUser> {
  const u = await getUser();
  if (!u) redirect("/sign-in");
  return u;
}

export function demoLogin(loginId: string, password: string) {
  return password === "demo123" ? DEMO_USERS[loginId.trim().toLowerCase()] ?? null : null;
}
