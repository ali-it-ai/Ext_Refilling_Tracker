# Refilling Record: Module Blueprint (to add into The Fire Wala OS)

This is the second Service module, after **Refilling Tracker** (see `docs/REFILLING-TRACKER-BLUEPRINT.md`).
It uses the same stack, theme, logo, house rules and shell, so read that file first. This file covers only
what is new.

## 1. What the module is

One **register** holds every refilling job. The module has **two separate components**, chosen with two big cards
at the top of `/refilling-record`:

| Component | Who | What they do | CRUD? |
| --- | --- | --- | --- |
| **Pickup & Delivery** | Pickup boy / delivery boy, on the phone | Two headings, **Pickup** and **Delivery**. Each shows that day's jobs: client name, location / address (maps link), contact (tel link), the person's name, and **one checklist of all items** (type, capacity, brand, NOS). They tick each item and pick its condition (pickup: Ok / Damaged / Leaking; delivery: Ok / Good / Other), then submit. Day filters: **Previous day · Today · Tomorrow** (tomorrow is view-only) + person chips | **No** — ticks + condition only |
| **Service Manager** | Service manager / admin | Dashboard (with **Pickup details** / **Delivery details** buttons), the full **Register** form, All Records, Module access, Settings, Import / Export | **Yes, everything** |

How data flows:

1. Service manager adds an entry in the **Register** (client, address, contact, pickup person + pickup date, cylinder rows).
2. The fields marked "Pickup me dikhega" appear on the **Pickup** screen on that date. The pickup boy ticks and submits → the register gets the picked counts, conditions and receipt date.
3. Service manager fills refilling / service, then dispatch date + delivery person + client representative.
4. Those appear on the **Delivery** screen. The delivery boy ticks + handover condition and submits → the register shows **Delivered**.

Stages of a record (used in All Records): Pickup pending → Service pending → Ready for delivery → Out for delivery → Delivered.

## 2. Status in the demo

| Done (UI, dummy data) | Not done |
| --- | --- |
| Both components, day filters, phone checklists, dashboard panels, full Register (new + edit), All Records, detail page, Add / Edit / Update / Delete buttons, Excel export, import format | Saving to a DB (buttons/ticks only show a "Demo" message), real role checks, notifications to phones, real import |

## 3. Routes

| Component | Tab | Route |
| --- | --- | --- |
| Pickup & Delivery | Pickup | `/refilling-record/field/pickup?day=yesterday\|today\|tomorrow&person=` |
| Pickup & Delivery | Delivery | `/refilling-record/field/delivery?day=…&person=` |
| Service Manager | Dashboard | `/refilling-record` (`?show=pickup\|delivery&day=` opens a panel) |
| Service Manager | Register | `/refilling-record/register` (new), `/register/[id]` (edit) |
| Service Manager | All Records | `/refilling-record/records`, detail `/records/[id]` |
| Service Manager | Module access | `/refilling-record/settings/access` |
| Service Manager | Settings | `/refilling-record/settings` |
| Service Manager | Import / Export | `/refilling-record/import-export` (the only place with Excel buttons) |

Phone bottom bar in this module: Dashboard · Register · Pickup · Delivery · More.

## 4. Pickup & Delivery (field screens)

- Header: heading tabs **Pickup** / **Delivery**, role tag ("Pickup person · phone"), day chips, person chips, count line ("6 pickup · 4 ho gaye").
- One card per job: Sr. No., client, status badge (Pending / Picked / Delivered), address, contact, person, note from the register.
- Per item row: label (type · capacity · brand), numbered tick boxes (one per cylinder) + "Sab" shortcut, condition pills, `x / y` counter.
- Footer: ticks left in red, submit button ("Sab pick ho gaya" / "N item pick — submit"). After submit the card locks (green).
- No add / edit / delete anywhere on these screens.

## 5. Register (Service Manager)

The full form; sections tagged with a small "… me dikhega" badge feed the field screens.

1. **Receipt / client** (Pickup + Delivery): date of receipt, Received From, contact person, location / address, contact number.
2. **Pickup** (Pickup): Cylinder brought by — Our team (pickup person name typed + pickup date) / By client; note for pickup person.
3. **Cylinders received** (Pickup + Delivery): rows of type (+ "Naya type"), brand, capacity, unit, NOS, condition; "+ Nayi row jodein"; total NOS. On edit, shows what the pickup boy ticked.
4. **Refilling / service**: refilling date, powder qty + unit, technician (typed). Per cylinder: accessories (multi), work (multi), final condition; "sab par" shortcut; "+ Naya accessory / work".
5. **Dispatch & handover** (Delivery): dispatch / delivery date, delivery person (typed), client representative, vehicle, condition during handover, delivery status.
6. **Aur jaankari**: user-defined extra rows.

Buttons: **Add entry**, or on edit **Update entry · Cancel · Delete**.

## 6. Dashboard (Service Manager)

- Period bar (This week default).
- **Pickup & Delivery** block with day chips and two buttons: **Pickup details** / **Delivery details** (each shows jobs · done · pending). Clicking one opens a table: Sr., client / address, person, items, tick `x/y` (red if short), condition (red if not Ok), status + Register link, and a link to the field person's screen.
- KPIs with "vs pichla": Cylinders picked, Refilled / serviced, Delivered, Pending delivery, Repair needed, Powder used.
- Charts: Picked vs delivered, by type, condition, technician workload, work performed, accessories.
- Attention list (kam mile, refilling pending, repair needed) → opens the record in the Register.

## 7. All Records and detail

- **All Records**: search, status chips (All / Pending / Delivered / Mere), stage chips + red **Kam mile** / **Repair needed**, filters panel, table (Sr. No. + date · Client · Cylinders · Pickup · Refilling · Dispatch · Stage · Edit / Delete). Edit opens `/register/[id]`.
- **Detail** `/records/[id]`: read-only boxes Receipt & pickup · Refilling / service (per-cylinder table) · Dispatch & handover, with **Edit in register** and Delete.

## 8. Module access, Settings, Import / Export

- **Module access**: designations × ticks **Pickup & Delivery (sirf tick)**, **Register (add / edit / delete)**, **Edit after delivered**, **Export Excel**. Default designations: Admin, Service manager, Pickup / delivery staff, Service technician, Sales executive, Accounts executive. Person overrides with Add / Edit / Delete (levels: None / Pickup & Delivery / Service Manager).
- **Settings**: register numbering and units; dropdown lists with Add / Edit / Delete; alerts; rules (only service manager edits the register; field staff only tick; short pickup alerts the manager; refilling date needs technician + powder; final condition before dispatch; warn on repair-needed dispatch; Delivered needs client representative).
- **Import / Export**: import format `refill-records` (one row per cylinder type); exports Full register / Per cylinder / This FY / This month via `/api/refilling-record/export?view=lines|cylinders&from=&to=`.

## 9. Data model (suggested for Supabase)

```
refill_records        id, sr_no (DB sequence), req_date, client_id?, client_name, address, phone,
                      contact_person, pickup_mode ('team'|'client'), pickup_person, pickup_plan, pickup_note,
                      picked_at?, pickup_remark?,                                   -- pickup checklist
                      refilling_date?, powder_qty?, powder_unit?, technician?,      -- service
                      delivery_plan?, dispatch_date?, client_rep?, delivery_person?, vehicle?, dispatch_note?,
                      delivery_checked_at?, handover_condition?, handover_other?,  -- delivery checklist
                      delivery_status ('Pending'|'Delivered'), created_by, created_at, updated_at
refill_record_lines   id, record_id, type, brand, capacity, unit, nos_required, condition, nos_picked, nos_handed
refill_record_cyls    id, line_id, idx, accessories text[], work text[], final_condition
refill_record_ticks   id, record_id, part ('pickup'|'delivery'), item, ticked_by, ticked_at   -- extra checklist ticks
```

- RLS following section 8:
  - Field staff can read only today ± 1 day jobs assigned to them, and update only `nos_picked` / `nos_handed`, the ticks, the conditions and `picked_at` / `delivery_checked_at` (via an RPC).
  - Only Service manager / admin can insert / update / delete in the register.
- Audit log on every change. One dashboard RPC per period.
- Push notifications in the main app:
  - register entry with pickup date → pickup person
  - pickup submitted → service manager
  - dispatch saved → delivery person
  - delivery submitted → service manager

## 10. Demo-only things (do NOT copy)

- The dummy data in `lib/refill-record/data.ts`: 96 seeded records, brands FireGuard / SafeLine / FlameStop / AquaShield, fixed DEMO_TODAY = 3 Dec 2026.
- The fixed demo user.
- Buttons that only show a "Demo" toast.
- Ticks that live only in the browser.

## 11. Prompt to use in the MAIN app repo

> Read `docs/REFILLING-TRACKER-BLUEPRINT.md` and `docs/REFILLING-RECORD-BLUEPRINT.md`. Add a second Service module
> **"Refilling Record"** at `/refilling-record`, built like Refilling Tracker, with two components: **Pickup & Delivery**
> (phone screens for the pickup / delivery person: that day's jobs with Previous day / Today / Tomorrow filters, one
> checklist per job, tick + condition only, no CRUD) and **Service Manager** (Dashboard with Pickup details / Delivery
> details panels, the full Register form, All Records, Module access, Settings, Import / Export). Create the tables in
> section 9 with RLS per role and audit. Reuse the app's components; do not copy the demo-only parts in section 10.
