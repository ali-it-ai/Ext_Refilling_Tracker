# Refilling Record: Module Blueprint (to add into The Fire Wala OS)

This is the second Service module, after **Refilling Tracker** (see `docs/REFILLING-TRACKER-BLUEPRINT.md`).
It uses the same stack, theme, logo, house rules and shell, so read that file first. This file covers only
what is new.

## 1. What the module is

A **register** for each batch of cylinders a client hands over. One entry follows the whole process:
receipt → refilling / service → dispatch → handover. It is separate from the bill (Challan / Invoice). The bill is
about money and signatures; the record is about the work done on **each cylinder**.

- Route: `/refilling-record`, under **Service** in the sidebar (icon `notebook-tabs`).
- Header: eyebrow "Service · Module", title "Refilling Record", SectionTabs.

## 2. Status in the demo

| Done (UI, dummy data) | Not done |
| --- | --- |
| All 6 tabs, the register form, edit page, Add / Edit / Update / Delete buttons, filters, the detail page, the Excel export endpoint, import format | Saving to a DB (Add / Update / Delete only show a demo message), DB tables, RLS, real access checks, real import |

## 3. Tabs (in this order)

| Tab | Route | Notes |
| --- | --- | --- |
| Dashboard | `/refilling-record` | Opens on **This week** |
| Record Entry | `/refilling-record/entry` | New register entry form |
| All Records | `/refilling-record/records` | List with filters; `/records/[id]` is the detail page |
| Module access | `/refilling-record/settings/access` | Per designation ticks |
| Settings | `/refilling-record/settings` | |
| Import / Export | `/refilling-record/import-export` | The only place with Excel buttons |

## 4. Record Entry: the register form (16 fields in 5 boxes)

Header line: "Naya register entry" with the next **Sr. No.** (auto, shown in red).

| Box | Field no. | Field | Input |
| --- | --- | --- | --- |
| 1 Receipt | 1 | Date of receipt | date, default today |
| | 2 | Received From | text with a client list (datalist) |
| | 3 | Contact Person | text |
| 2 Cylinders received | 4 | Type of cylinder | select: ABC, CO2, DCP, BC, Water, Foam, Modular, plus "+ Naya type (khud likhein)" which turns it into a text box |
| | 4.1 | Capacity + unit | number + select (kg / litre) |
| | 4.2 | Number (NOS) | number |
| | 5 | Condition received | select: Ok / Damaged / Leaking (red text when not Ok) |
| | | | One row per type; **"+ Nayi row jodein"** adds a row; bin icon deletes it; live **Total cylinders: N NOS** |
| 3 Cylinder brought by | 6 | Brought by | pills: Our team / By client. "Our team" shows a **free text** box for the person's name (no dropdown) |
| 4 Refilling / service | 7 | Refilling Date | date |
| | 8 | Total powder used | number + unit (kg / g / litre) |
| | 11 | Name of technician | **free text** (no dropdown) |
| | 9 | Accessories used | **per cylinder**, multi-select pills: Gauge, Hose, Valve, Ring, Belt |
| | 10 | Work performed | **per cylinder**, multi-select pills: Cleaning, Painting, Valve replace, Leak test, Refilling |
| | 12 | Final condition | **per cylinder** select: Ok / Repair needed (red when Repair needed) |
| 5 Dispatch & handover | 13 | Dispatch Date | date |
| | 14 | Client Representative | text |
| | 15 | Condition during handover | pills: Ok / Good / Other (Other opens a text box) |
| | 16 | Delivery status | pills: Delivered / Pending (default Pending) |

**Per-cylinder block (box 4).** For every line in box 2 there is a card "ABC · 6 kg · 3 NOS". At the top of the card,
a **Shortcut — sab N cylinders par ek saath lagao** row applies accessories or work to all cylinders of that line
at once. Below it there is one row per cylinder (#1, #2 …) with its own Accessories, Work and Final condition, so
one cylinder can have several of each. The number of cylinder rows is capped at 50 per line.

Each line card also has **"+ Naya accessory"** and **"+ Naya work"** to add the user's own option for that line.

**Box 6 "Aur jaankari"**: free rows (label + value) with "+ Nayi row jodein" and delete, for anything else
(seal no., batch no., remark …). Posted as `extra_label[]` / `extra_value[]`.

Buttons: new entry → **Add record**; edit mode (`/records/[id]/edit`, same form pre-filled) → **Update record**,
Cancel, **Delete** (confirm dialog).

Boxes 4 and 5 can be left empty on day one; the same record is filled in later as the work moves on.

Field names posted by the form: `receipt_date, received_from, contact_person, l{i}_type, l{i}_capacity, l{i}_unit,
l{i}_nos, l{i}_condition, brought_by, brought_by_name, refilling_date, powder_qty, powder_unit, technician,
l{i}_c{j}_acc[], l{i}_c{j}_work[], l{i}_c{j}_final, dispatch_date, client_rep, handover_condition, handover_other,
delivery_status`.

## 4b. CRUD everywhere

| Where | Add | Edit / Update | Delete |
| --- | --- | --- | --- |
| Records | "Add record" button next to the tabs + Record Entry | pencil in each table row and Edit on the detail page → `/records/[id]/edit` | bin in each row, Delete on detail and edit pages (confirm dialog) |
| Settings → Dropdown lists | input + Add under each list | pencil → inline input → Update | bin (confirm) |
| Module access → Person overrides | "Add override" (name, access, reason) | pencil → Update | bin (confirm) |

Shared components: `components/crud.tsx` (DeleteButton, ConfirmDialog, RowActions, EditableList, ExtraRows, AddOption,
useToast) and `components/overrides-editor.tsx`. In the demo they change local state only or show a toast.

## 5. All Records (list)

- Search (Sr. No., client, contact, technician, type).
- Status chips with counts: All · Pending · Delivered · Mere (records I created).
- Type chips: Sab types, ABC … Modular.
- Red gap chips with counts: **Repair needed**, **Refilling pending**.
- A collapsible "Filters" panel: type, condition received, technician, brought by, date from / to.
- Active filters row and "Sab filter hatayein". 50 rows per page. All filters live in the URL.
- Desktop table columns: Sr. No. + receipt date · Received from / contact · brought by · Cylinders (type cap × NOS,
  with a red Damaged / Leaking tag) · Refilling (date, technician, powder) · Final (Ok / "N repair") · Dispatch /
  handover (date, client rep, condition) · Status (Delivered / Pending badge + stage).
- Red cells (`td.gap`): refilling pending, repair needed.
- Phone: cards in place of the table.
- Stage of a record: Received → Refilled → Dispatched → Delivered.

**Detail page** `/records/[id]`: Receipt box, Refilling / service box, a per-cylinder table (type rows span their
cylinders; accessories, work and final condition for each), and Dispatch & handover.

## 6. Dashboard

Period bar like the Tracker (This week default · This month · Last month · This FY · Last FY · Custom), "vs pichla".

- KPI cards: Cylinders received · Refilled / serviced · Delivered · Pending delivery (all time) · Repair needed
  (up is bad) · Powder used (kg).
- Charts (CSS only): Received vs delivered (last 6 months) · Cylinders received by type · Condition when received ·
  Technician workload · Work performed · Accessories used.
- Attention list: refilling pending, repair needed, leaking received. Each row links to the record.
- Every number links to All Records with the matching filter.

## 7. Module access, Settings, Import / Export

- **Module access**: a table of designations with People count, Access level (None / View / Entry / Manager) and ticks
  for *Edit after delivery* and *Export Excel*, plus person overrides. Only a Manager can change it.
- **Settings** (only a Manager can change): register numbering (next Sr. No.; reset to 1 on 1 April or keep going),
  units (capacity, powder, number), dropdown lists with Add / Edit / Delete (types, accessories, work, conditions, statuses; names are typed, so no technician list),
  alerts (delivery pending after N days, refilling target N days after receipt), and rules checked on save:
  Refilling Date needs Technician and Powder used; every cylinder needs a Final condition before dispatch; warn when
  a "Repair needed" cylinder is dispatched; Delivered needs a Client Representative.
- **Import / Export**:
  - Import format `refill-records` (22 columns, one row per cylinder line), downloadable template.
  - Exports: Full register · Per cylinder (one row per cylinder with accessories / work / final) · This FY ·
    This month. Endpoint: `/api/refilling-record/export?view=lines|cylinders&from=&to=`.

## 8. Data model (suggested for Supabase)

```
refill_records      id, sr_no (DB sequence per FY), receipt_date, received_from, client_id?, contact_person,
                    brought_by ('team'|'client'), brought_by_staff_id?, refilling_date?, powder_qty?, powder_unit?,
                    technician_id?, dispatch_date?, client_rep?, handover_condition?, handover_other?,
                    delivery_status ('Pending'|'Delivered'), created_by, created_at, updated_at
refill_record_lines id, record_id, type, capacity, unit, nos, condition_received
refill_record_cyls  id, line_id, idx (1..nos), accessories text[], work text[], final_condition
```

RLS on all three tables, audit log on every change, edits blocked after Delivered unless the person has
*Edit after delivery*. One dashboard RPC per period.

## 9. Demo-only things (do NOT copy)

The dummy data (`lib/refill-record/data.ts`, 96 seeded records, fixed DEMO_TODAY = 3 Dec 2026), the fixed demo user,
and the disabled Save button.

## 10. Prompt to use in the MAIN app repo

> Read `docs/REFILLING-TRACKER-BLUEPRINT.md` and `docs/REFILLING-RECORD-BLUEPRINT.md`. Add a second Service module
> **"Refilling Record"** at `/refilling-record`, built like Refilling Tracker. Tabs: Dashboard · Record Entry ·
> All Records · Module access · Settings · Import / Export. Build the register form exactly as in section 4,
> including per-cylinder multi-select accessories and work with the "sab cylinders par" shortcut. Create the tables
> in section 8 with RLS and audit. Reuse the app's components; do not copy the demo-only parts in section 9.
