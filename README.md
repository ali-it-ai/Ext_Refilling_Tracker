# Fire Wala OS (Demo) — Extinguisher Refilling Tracker

A demo of the **Extinguisher Refilling Tracker** module, built in the same style as the main
Fire Wala OS app (theme, layout and module pattern copied from the app blueprint).
**Dummy data only**: no real customers, rates, people or logo.

## Run

```bash
npm install
npm run dev
```

Open http://localhost:3000 → sign in with `admin` / `demo123` (manager, sees ₹ rates)
or `store` / `demo123` (entry level, rates hidden).

## What is inside

- **Stack:** Next.js 16 (App Router, `proxy.ts`), React 19, TypeScript, Tailwind CSS 4 (tokens in `app/globals.css`), lucide-react, exceljs.
- **App shell:** resizable sidebar (My work + departments), sticky header (search, bell, **Aa** display settings, हिं/EN, avatar), phone bottom bar.
- **Module `/refilling`** (Service department), tabs:
  | Tab | Route |
  |---|---|
  | Dashboard | `/refilling` — period filter in URL, 6 KPI cards with "vs pichla", CSS-only charts, attention list, Excel |
  | Bill (Challan / Invoice) | `/refilling/bills` — URL filters, status chips with counts, 50/page, "Sab filter hatayein"; `/bills/new`, `/bills/[id]` |
  | Photos | `/refilling/photos` |
  | T&C Library | `/refilling/terms` |
  | Module access | `/refilling/settings/access` |
  | Settings | `/refilling/settings` |
  | Import / Export | `/refilling/import-export` — "Download format (Excel)" + exports |
- Demo data: `lib/refilling/data.ts` (later replaced by Supabase tables, same shapes).
- Placeholder logo: `components/logo.tsx` + `public/brand/flame.svg`.

Checks: `npm run typecheck`, `npm run lint`, `npm run build`.
