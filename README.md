# Fire Wala OS (Demo) — Extinguisher Refilling Tracker

A demo of the **Extinguisher Refilling Tracker** module, built in the same style as the main
Fire Wala OS app (theme, layout and module pattern copied from the app blueprint).
**Dummy data only**: no real customers, rates, people or logo.

## Run

```bash
npm install
npm run dev
```

Open http://localhost:3000 — there is no login; the app opens straight on the module
as a demo admin (`lib/session.ts`). In the main app, its own login and access take over.

## What is inside

- **Stack:** Next.js 16 (App Router, `proxy.ts`), React 19, TypeScript, Tailwind CSS 4 (tokens in `app/globals.css`), lucide-react, exceljs.
- **App shell:** resizable sidebar (Service → Refilling Tracker and Refilling Record; the other modules live in the main app), sticky header (search, bell, **Aa** display settings, हिं/EN, avatar), phone bottom bar.
- **Module `/refilling`** (Service department), tabs:
  | Tab | Route |
  |---|---|
  | Dashboard | `/refilling` — opens on "This week"; period filter in URL, 6 KPI cards with "vs pichla", CSS-only charts, attention list |
  | All Bills | `/refilling/bills` — URL filters, status chips with counts, 50/page, "Sab filter hatayein"; `/bills/new` is the paper slip as a form (client, pickup, delivery, reason, condition, 7 extinguisher types, signatures, remarks); `/bills/[id]` |
  | Photos | `/refilling/photos` |
  | T&C Library | `/refilling/terms` |
  | Module access | `/refilling/settings/access` |
  | Settings | `/refilling/settings` |
  | Import / Export | `/refilling/import-export` — "Download format (Excel)" + exports |
- **Module `/refilling-record`** (Service department): a register in 3 parts: **Pickup** (Sales requirement → pickup
  person ticks a phone checklist → Sales sees required vs picked) · **Service** (service manager edits accessories, powder,
  technician, work, final condition per cylinder) · **Delivery** (dispatch entry → delivery person ticks a phone
  checklist + handover condition → manager marks Delivered). Tabs: Dashboard · Pickup · Service · Delivery · All Records ·
  Module access · Settings · Import / Export. Full spec: `docs/REFILLING-RECORD-BLUEPRINT.md`.
- Demo data: `lib/refilling/data.ts` (later replaced by Supabase tables, same shapes).
- Logo: company flame mark `public/brand/flame.png` (+ name in text) in `components/logo.tsx`; app icon `app/icon.png`.

Checks: `npm run typecheck`, `npm run lint`, `npm run build`.
