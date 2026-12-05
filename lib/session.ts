import { cookies } from "next/headers";
import { redirect } from "next/navigation";

/**
 * Demo login: fixed demo IDs below (no real accounts, no real passwords) — the cookie remembers who logged in.
 * When this module moves into the main app, its own CurrentUser / requireUser()
 * (Supabase Auth + RLS) takes over and these flags come from Module access.
 */
export type CurrentUser = {
  name: string;
  code: string;
  designation: string;
  isAdmin: boolean;
  /** Refilling Tracker access level */
  refillRole: "none" | "view" | "entry" | "manager";
  /** Refilling Record access: admin = both components, manager = Service Manager, field = Pickup & Delivery only */
  recordRole: "none" | "field" | "manager" | "admin";
  seeRates: boolean;
  persona: Persona;
};

export const PERSONAS = ["admin", "manager", "pickup"] as const;
export type Persona = (typeof PERSONAS)[number];
export const PERSONA_COOKIE = "tfw_demo_as";

const USERS: Record<Persona, CurrentUser> = {
  admin: { persona: "admin", name: "Demo Admin", code: "TFW-001", designation: "Admin", isAdmin: true, refillRole: "manager", recordRole: "admin", seeRates: true },
  manager: { persona: "manager", name: "Sanjay Gupta", code: "TFW-014", designation: "Service Manager", isAdmin: false, refillRole: "none", recordRole: "manager", seeRates: false },
  pickup: { persona: "pickup", name: "Ravi Kumar", code: "TFW-031", designation: "Pickup / Delivery boy", isAdmin: false, refillRole: "none", recordRole: "field", seeRates: false },
};

/** Demo IDs — shown on the login page. NOT real credentials; replaced by Supabase Auth in the main app. */
export const DEMO_LOGINS: { persona: Persona; id: string; password: string }[] = [
  { persona: "admin", id: "admin", password: "admin@123" },
  { persona: "manager", id: "manager", password: "manager@123" },
  { persona: "pickup", id: "ravi", password: "ravi@123" },
];

export function userOf(p: Persona) {
  return USERS[p];
}

export const PERSONA_LABEL: Record<Persona, string> = { admin: "Admin", manager: "Service Manager", pickup: "Pickup boy" };

/** Where each person lands after opening the app */
export function homeOf(u: CurrentUser) {
  if (u.recordRole === "field") return "/refilling-record/field/pickup";
  if (u.refillRole === "none" && u.recordRole !== "none") return "/refilling-record";
  return "/refilling";
}

export async function getUser(): Promise<CurrentUser | null> {
  const v = (await cookies()).get(PERSONA_COOKIE)?.value as Persona | undefined;
  return v && PERSONAS.includes(v) ? USERS[v] : null;
}

/** Not logged in → login page */
export async function requireUser(): Promise<CurrentUser> {
  const u = await getUser();
  if (!u) redirect("/login");
  return u;
}
