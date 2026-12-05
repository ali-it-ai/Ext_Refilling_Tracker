# Fire Wala OS (Demo) — Service modules: Refilling Tracker + Refilling Record

A demo of two **Service** department modules, built in the same style as the main Fire Wala OS app.
**Dummy data only**: no real customers, rates or people.

## Integration docs (for the main app repo `KRA-KPI-system`)

| Module | File |
|---|---|
| Refilling Tracker (`/refilling`) — challan / invoice slips, photos, T&C | [`docs/MODULE-REFILLING-TRACKER.md`](docs/MODULE-REFILLING-TRACKER.md) |
| Refilling Record (`/refilling-record`) — register + Pickup & Delivery checklists | [`docs/MODULE-REFILLING-RECORD.md`](docs/MODULE-REFILLING-RECORD.md) |

These two files are the final spec. Copy them into the main repo and build the modules there with the app's own
login, access, components and database.

## Run the demo

```bash
npm install
npm run dev
```

Open http://localhost:3000. The demo has a **demo-only login** (`/login`, IDs shown on the page) to view the app as
Admin, Service Manager or Pickup boy. It is not part of the modules and is not used in the main app.

Checks: `npm run typecheck`, `npm run lint`, `npm run build`.
