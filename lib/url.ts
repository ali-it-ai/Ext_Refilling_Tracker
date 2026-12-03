export type Params = Record<string, string | undefined>;

/** Build a URL from current params with some changed (undefined/"" removes). Resets page unless page is changed. */
export function hrefWith(base: string, current: Params, changes: Params) {
  const next: Params = { ...current, ...changes };
  if (!("page" in changes)) delete next.page;
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(next)) if (v) sp.set(k, v);
  const qs = sp.toString();
  return qs ? `${base}?${qs}` : base;
}

/** Flatten Next's searchParams (string | string[]) into simple strings */
export function flat(sp: Record<string, string | string[] | undefined>): Params {
  const out: Params = {};
  for (const [k, v] of Object.entries(sp)) out[k] = Array.isArray(v) ? v[0] : v;
  return out;
}
