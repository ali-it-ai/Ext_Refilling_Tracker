/**
 * Demo user — there is no login in this demo.
 * When this module moves into the main app, its own CurrentUser / requireUser()
 * (Supabase Auth + RLS) takes over and these flags come from Module access.
 */
export type CurrentUser = {
  name: string;
  code: string;
  designation: string;
  isAdmin: boolean;
  /** Refilling module access level */
  refillRole: "none" | "view" | "entry" | "manager";
  seeRates: boolean;
};

const DEMO_USER: CurrentUser = {
  name: "Demo Admin",
  code: "TFW-001",
  designation: "Admin",
  isAdmin: true,
  refillRole: "manager",
  seeRates: true,
};

export async function getUser(): Promise<CurrentUser> {
  return DEMO_USER;
}

export async function requireUser(): Promise<CurrentUser> {
  return DEMO_USER;
}
