# Module: Refilling Record (Service department)

**For:** the main app repo `KRA-KPI-system` (The Fire Wala OS).
**Goal:** add this module inside the existing app, under the **Service** department, using the app's own login,
access system, components, database and shell. This file describes **only the module**: what it does, its screens,
fields, rules and data. Build it the same way as the existing **Project Quotation** module.

> The other Service module, **Refilling Tracker** (challan / invoice slips), is in `MODULE-REFILLING-TRACKER.md`.
> The two are separate modules and share only the extinguisher type list (`EXT_TYPES`).

---

## 1. What the module does

- **Menu name / page title:** Refilling Record. **Route:** `/refilling-record`.
  Menu item under Service: `key: "refilling-record"`, icon `notebook-tabs`,
  blurb "Register — receipt se refilling aur handover tak har cylinder ka record".
- **Job:** a **register** of every refilling job: client and address, which cylinders were received (type, brand, capacity,
  quantity, condition), what was done to each cylinder (accessories, work, powder, technician, final condition), and how
  they were dispatched and handed over.
- The module has **two components**:

| Component | Who uses it | What they can do |
|---|---|---|
| **Pickup & Delivery** | Pickup boy / delivery boy, on the phone | See **their own** pickup and delivery jobs for Previous day / Today / Tomorrow. **Only tick** each item picked / delivered and choose its condition, then submit. **No add / edit / delete.** |
| **Service Manager** | Service manager, admin | Dashboard (with Pickup details / Delivery details), the full **Register** form, All Records, Module access, Settings, Import / Export. Manages all details. |

**Flow**

1. Service manager adds an entry in the **Register**: client, address, contact, pickup person + pickup date, cylinder rows.
2. On the pickup date, the job appears in that pickup boy's **Pickup** list. He ticks what he actually picked, picks the
   condition of each item, and submits → the register gets the picked quantities, conditions and the receipt date.
3. Service manager fills **Refilling / service** (per cylinder), then **Dispatch**: delivery date, delivery person,
   client representative, vehicle.
4. On the delivery date, the job appears in that delivery boy's **Delivery** list. He ticks what he handed over and the
   handover condition, and submits → the register shows **Delivered**.
5. The service manager sees all of this live on the Dashboard (Pickup details / Delivery details) and in All Records.

**Stages of an entry** (shown in All Records): Pickup pending → Service pending → Ready for delivery →
Out for delivery → Delivered.

---

## 2. House rules this module follows (same as the rest of the app)

- Reuse the app's existing pieces: `components/ui/*`, `PageHeader` / `Section` / `EmptyState` / `ReadOnlyNote`,
  `SectionTabs`, filter chips + search + pager, KPI cards and CSS bar charts (Project Quotation), `lib/format.ts`,
  `requireUser()` / `CurrentUser`, `lib/import/formats.ts` + `ImportPanel`, `lib/menus.ts`, the app's toast and confirm dialog.
- IST dates, Indian FY, Hinglish microcopy. Phone first for the Pickup & Delivery component (44px tap targets).
- **Lists:** filters in the URL, one `q=` search, chips with counts, "Mere", active-filter chips, 50 rows per page,
  **gaps in red** (short pickup, repair needed, bad condition).
- **Dashboard:** period chips in the URL → panels → KPI row (cards are links) → CSS bar charts → attention list. One RPC.
- **Excel downloads only in the Import / Export tab.**
- Every route has `loading.tsx`. Writes via server actions + zod + `audit_logs`. No hard deletes.

---

## 3. Access (wire into the app's access system)

Add to `CurrentUser`: **`recordRole: none | field | manager`** (+ `recordEditAfterDelivery`, `recordExport` ticks),
set per designation in **Module access** (section 5.5), with person overrides.

| recordRole | Menu entry | Opens on | Can see | Cannot |
|---|---|---|---|---|
| `none` | hidden | `/no-access` | — | everything |
| `field` | "Pickup & Delivery" (icon `clipboard-check`) → `/refilling-record/field/pickup` | Pickup list | **Pickup** and **Delivery** tabs, **only jobs where they are the named person** | Dashboard, Register, All Records, Settings, Access, Import / Export, Excel export API |
| `manager` | "Refilling Record" → `/refilling-record` | Dashboard | all Service Manager tabs | the field tick screens (they watch them via Dashboard panels) |
| admin (app admin) | "Refilling Record" | Dashboard | **both** components: a two-card switch at the top (Pickup & Delivery / Service Manager) | — |

Guards (server-side, not just hidden links):
- Manager screens sit in a route group `(manager)` whose `layout.tsx` redirects `field` users to `/refilling-record/field/pickup`.
- `field/layout.tsx` redirects `manager` users to `/refilling-record?show=pickup#field`.
- Root `layout.tsx`: `none` → `/no-access`.
- RLS mirrors this (section 6.3).

Phone bottom bar (if the app has per-module quick links):
`field` → Pickup · Delivery · More · `manager` → Dashboard · Register · Records · More.

---

## 4. Layout and routes

```
┌ PageHeader ───────────────────────────────────────────────────────────────┐
│ SERVICE · MODULE                         (field user: "Namaste, <name>")   │
│ Refilling Record                          (field user: "Pickup & Delivery")│
├ [admin only] two cards: Pickup & Delivery | Service Manager ──────────────┤
├ SectionTabs of the open component ──────────────────── [+ New entry] ─────┤
│ Service Manager: Dashboard | Register | All Records | Module access |       │
│                  Settings | Import / Export                                 │
│ Pickup & Delivery: Pickup | Delivery                                        │
└─────────────────────────────────────────────────────────────────────────────┘
```

| Component | Tab | Route |
|---|---|---|
| Pickup & Delivery | Pickup | `/refilling-record/field/pickup?day=yesterday\|today\|tomorrow` |
| Pickup & Delivery | Delivery | `/refilling-record/field/delivery?day=…` |
| Service Manager | Dashboard | `/refilling-record` (`?show=pickup\|delivery&day=` opens a panel) |
| Service Manager | Register | `/refilling-record/register` (new) · `/refilling-record/register/[id]` (edit) |
| Service Manager | All Records | `/refilling-record/records` · detail `/refilling-record/records/[id]` |
| Service Manager | Module access | `/refilling-record/settings/access` |
| Service Manager | Settings | `/refilling-record/settings` |
| Service Manager | Import / Export | `/refilling-record/import-export` |

`+ New entry` (manager tabs only) → `/refilling-record/register`.

**Folders**
```
app/(employee)/refilling-record/
  layout.tsx                         guard + header + component switch / tabs
  field/layout.tsx  field/page.tsx (→ pickup)  field/pickup/page.tsx  field/delivery/page.tsx
  (manager)/layout.tsx               guard
  (manager)/page.tsx                 Dashboard
  (manager)/register/page.tsx  (manager)/register/[id]/page.tsx
  (manager)/records/page.tsx   (manager)/records/[id]/page.tsx
  (manager)/settings/page.tsx  (manager)/settings/access/page.tsx  (manager)/import-export/page.tsx
app/api/refilling-record/export/route.ts
components/refill-record/
  record-switch.tsx  field-page.tsx  field-job.tsx  register-form.tsx  line-row.tsx  multi-chips.tsx  ui.tsx
lib/refill-record/  queries.ts  tabs.ts  constants.ts
lib/refill-record-actions.ts
```

---

## 5. Screens

### 5.1 Pickup & Delivery (field component, phone)

Same screen for **Pickup** and **Delivery**; only the data and the condition options differ.

- Top: short instruction ("Client ke paas jaa kar jo cylinder mile unpar tick karein aur condition chunein." /
  "Client ko jo cylinder diye unpar tick karein aur handover ki condition chunein.").
- **Day chips:** Previous day · **Today** (default) · Tomorrow. Tomorrow is **view-only** ("Kal ka kaam — kal tick hoga").
- Count line: `03 Dec 2026 · 3 pickup · 1 ho gaye`.
- Admin viewing this screen also gets **person chips** (Sab log / each name). A field user sees only their own jobs.
- **One card per job** (2 columns on desktop):
  - Sr. No., **client name**, badge Pending / Picked / Delivered.
  - **Location / address** (tap → Google Maps), contact person + **phone** (tap → call), "Pickup by / Delivery by: <name>",
    note from the register (e.g. "Gate pass security se lena").
  - **Checklist — one row per cylinder type:** "ABC · 6 kg · FireGuard" + `x / y` counter, then **numbered tick boxes,
    one per cylinder** (tap to tick ✓), and a **"Sab"** shortcut to tick all.
  - **Condition** per row (pill buttons): Pickup → **Ok / Damaged / Leaking**; Delivery → **Ok / Good / Other**.
  - **Photo proof:** "Photo lein" button (opens the phone camera; several photos allowed). Each photo shows a
    thumbnail with the time stamp and a ✕ to remove it before submit. Pickup: photo of the cylinders' condition at pickup.
    Delivery: photo of the delivered items at handover. **A photo is required:** the submit button
    stays disabled until at least one photo is taken; the card shows in red
    "Photo zaroori hai — bina photo submit nahi hoga" and the footer "· photo baaki". After submit: "N photo proof ke saath submit hua".
  - Footer: "Tick: 5 / 7 · 2 baaki" (red when short) and the submit button
    ("Sab pick ho gaya" / "5 item pick — submit"; delivery: "Sab deliver ho gaya").
  - After submit: card turns green and locks: "Pickup ho gaya · <date> — register me update". No undo for the field user.
- **What a pickup job shows** = register fields: client, address, contact, pickup person, pickup note, cylinder rows
  (type, capacity, brand, quantity), with the received condition pre-selected.
- **What a delivery job shows** = client, address, client representative (or contact person) + phone, delivery person,
  dispatch note, cylinder rows with the **picked** quantity.
- Which jobs appear:
  - Pickup list: entries with "brought by = our team" and **pickup date** = the chosen day.
  - Delivery list: entries with **delivery date** = the chosen day (dispatch date, or planned date once refilled).

**On submit (server action):**
- Both: reject the submit if no photo is attached (check on the server too, not only the disabled button).
- Both: upload the photos to Storage (evidence files) with time + GPS + taken_by, saved as `refill_record_photos`.
- Pickup → `nos_picked` per line, `condition` per line, `receipt_date = now`, tick log rows; manager sees "Picked"
  and any shortfall in red ("1 kam mile").
- Delivery → `nos_handed` per line, `handover_condition`, `delivery_checked_at = now`, **`delivery_status = Delivered`**.

### 5.2 Dashboard (Service Manager)

1. **Period chips:** This week (default) · This month · Last month · This FY · Last FY · Custom.
2. **Pickup & Delivery block** (heading "Pickup & Delivery — Today") with its own day chips (Previous day / Today / Tomorrow)
   and **two buttons**:
   - **Pickup details** — "6 jobs · 4 picked · 2 pending"
   - **Delivery details** — "6 jobs · 1 delivered · 5 pending"

   Clicking one opens a table under it (`?show=pickup|delivery`): Sr. (→ record) · Client / address · Pickup by / Delivery by ·
   Items ("ABC 2 kg ×4, DCP 6 kg ×6") · Tick (`9/10`, red when short, `—/7` when not done) · Condition (red when not Ok) ·
   Photo (count of proof photos; red "missing" when submitted without a photo) ·
   Status (Picked / Delivered / Pending) + **Register** link. Header link: "Pickup person ki screen dekhein →" (admin).
3. **KPI cards** (with "vs pichla"): Cylinders picked · Refilled / serviced · Delivered · Pending delivery (aaj tak) ·
   Repair needed · Powder used (kg). Each links to the filtered All Records.
4. **Charts:** Picked vs delivered (6 months) · Cylinders picked by type · Condition when received · Technician workload ·
   Work performed · Accessories used.
5. **Attention list:** "N kam mile pickup me" (red) · "Refilling pending" (yellow, received ≥ 1 day ago) ·
   "N repair needed" (red). Each row → that entry in the Register.

### 5.3 Register (Service Manager) — the full form

New: `/register` (next Sr. No. shown big in red). Edit: `/register/[id]` (header "Register — Sr. No. N",
back link to the record). Sections tagged **"Pickup me dikhega" / "Delivery me dikhega"** feed the field screens.

| # | Section | Fields | Shown to field staff |
|---|---|---|---|
| 1 | **Receipt / client** | Date of receipt (entry) · Received From (client, with suggestions from Customers) · Contact Person · Location / Address · Contact number | Pickup + Delivery |
| 2 | **Pickup** | Cylinder brought by: **Our team** / **By client** (pills). If Our team: **Pickup person ka naam** (typed, free text) · **Pickup date** · Note for pickup person | Pickup |
| 3 | **Cylinders received** | One row per type: **Type** (select + "Naya type") · **Brand** (free text with suggestions) · **Capacity** · **Unit** (kg / litre) · **NOS** · **Condition (received)** (Ok / Damaged / Leaking) · delete. "+ Nayi row jodein". Total cylinders (NOS). On edit: "Pickup person ne tick kiye: ABC 4/4 · DCP 5/6" | Pickup + Delivery |
| 4 | **Refilling / service** | Refilling Date · Total quantity of powder used + unit (kg / g / litre) · Name of technician (typed). Then **per cylinder** (one row per picked cylinder, grouped by type): Accessories used (multi: Gauge, Hose, Valve, Ring, Belt) · Work performed (multi: Cleaning, Painting, Valve replace, Leak test, Refilling) · Final condition (Ok / Repair needed, red when repair). Per type: **shortcut row** "sab N cylinders par ek saath lagao", "+ Naya accessory", "+ Naya work" | — |
| 5 | **Dispatch & handover** | Dispatch / delivery date · **Delivery person ka naam** (typed) · Client Representative ("Order kisko handover karna hai") · Vehicle · Condition during handover (Ok / Good / Other + text) · Delivery status (Delivered / Pending) | Delivery |
| 6 | **Aur jaankari** | Own label + value rows ("+ Nayi row jodein") | — |

Buttons: New → **Add entry**. Edit → **Update entry** · Cancel · **Delete** (confirm dialog).
Handover condition and Delivered status are normally filled by the delivery boy's submit; the manager can correct them here.

### 5.4 All Records (Service Manager)

- Search `q=`: Sr. No., client, contact, address, phone, pickup / delivery person, technician, client rep, type, brand.
- Status chips: All · Pending · Delivered · Mere. **Stage chips** with counts (Pickup pending · Service pending ·
  Ready for delivery · Out for delivery · Delivered) + red **Kam mile** and **Repair needed**.
- Filters panel: type, received condition, technician, brought by, date range.
- Table: Sr. No. + date · Client (+ contact) · Cylinders (type capacity × NOS, bad condition in red) ·
  Pickup (date + person, "N kam mile" red) · Refilling (date + technician, "N repair" red) ·
  Dispatch (date + client rep) · Stage badge · Edit (→ Register) / Delete. Phone: cards.
- **Detail** `/records/[id]` (read only): header Sr. No. + stage badge, **Edit in register** and Delete buttons;
  boxes **Receipt & pickup** (client card, date, pickup by / date, picked vs required, note, remark) ·
  **Refilling / service** (refilling date, powder, technician, final condition summary, and a table per cylinder:
  Type · Brand · Lena · Mile · Condition · # · Accessories · Work · Final) ·
  **Dispatch & handover** (dispatch date, client rep, delivery person, vehicle, delivery checklist done + "N nahi diye",
  handover condition, status), plus **Pickup photo proof** / **Delivery photo proof** (count, red "Missing").

### 5.5 Module access

- Table: Designation · People · **Pickup & Delivery** (sirf tick) · **Register** (add / edit / delete) ·
  **Edit after delivered** · **Export Excel**.
- Default: Admin ✓✓✓✓ · Service manager ✓✓✓✓ · Pickup / delivery staff ✓ only · Service technician — ·
  Sales executive — · Accounts executive: Export only.
- Person overrides (Add / Edit / Delete), levels: None · Pickup & Delivery · Service Manager.
- Only admin can change access (others see it read only). Changes → `audit_logs`.

### 5.6 Settings

| Card | Fields |
|---|---|
| Register numbering | Next Sr. No. · Reset every FY? |
| Units | Capacity units (kg, litre) · Powder units (kg, g, litre) · Number unit (NOS) |
| Dropdown lists (Add / Edit / Delete each) | Type of cylinder · Accessories used · Work performed · Condition (received) · Final condition · Condition during handover · Delivery status · Brand suggestions |
| Alerts | Delivery pending alert after (7 days) · Refilling target (2 days after receipt) |
| Rules (on / off) | Register editable only by service manager / admin · Pickup / delivery staff can only tick · Photo required on pickup and delivery submit · Short pickup alerts the service manager · Refilling date needs technician + powder · Final condition required for every cylinder before dispatch · Warn when dispatching a "Repair needed" cylinder · Delivered needs client representative |

Editable by service manager / admin. Save with reason → `audit_logs`.

### 5.7 Import / Export

**Import** format `refill-records` (add to `lib/import/formats.ts`): one row = one cylinder type; rows with the same
Sr. No. become one entry. Columns: Sr. No.* · Date of receipt* · Client* · Address · Contact Person · Contact number ·
Type of cylinder* · Brand · Capacity* · Capacity unit* · NOS required* · Condition · Pickup by (team / client) ·
Pickup by (name) · Pickup date · NOS picked · Refilling Date · Powder used · Powder unit · Accessories used (comma list) ·
Work performed (comma list) · Name of technician · Final condition · Dispatch Date · Client Representative ·
Delivery person · NOS handed over · Condition during handover · Delivery status.

**Export** (`/api/refilling-record/export?view=lines|cylinders&from=&to=`, manager / admin only):
Full register (one row per type) · Per cylinder detail (one row per cylinder: accessories, work, final) · This FY · This month.
Log every export.

---

## 6. Data

### 6.1 Fixed lists (editable in Settings)

```
EXT_TYPES            ABC, CO2, DCP, BC, Water, Foam, Modular   (shared with Refilling Tracker)
CAP_UNITS            kg, litre
POWDER_UNITS         kg, g, litre
RECEIVED_CONDITIONS  Ok, Damaged, Leaking
ACCESSORIES          Gauge, Hose, Valve, Ring, Belt
WORKS                Cleaning, Painting, Valve replace, Leak test, Refilling
FINAL_CONDITIONS     Ok, Repair needed
HANDOVER_CONDITIONS  Ok, Good, Other
DELIVERY_STATUSES    Delivered, Pending
BRANDS (suggestions) free text; suggestions are managed in Settings
```

Stage of an entry:
`no receipt_date` → Pickup pending · `no refilling_date` → Service pending · `no dispatch_date` → Ready for delivery ·
`dispatched, not Delivered` → Out for delivery · `Delivered`.
Short pickup = Σ(nos − nos_picked) > 0 after pickup. Repair needed = cylinders with final = Repair needed.

### 6.2 Tables (Supabase, adjust to house naming)

```
refill_records        id, sr_no (DB sequence), receipt_entry_date, customer_id?, client_name, address, phone,
                      contact_person, pickup_mode ('team'|'client'), pickup_person_id?, pickup_person_name,
                      pickup_plan_date, pickup_note,
                      receipt_date?, pickup_remark?,                               -- set by pickup submit
                      refilling_date?, powder_qty?, powder_unit?, technician_name?,
                      delivery_plan_date?, dispatch_date?, client_rep?, delivery_person_id?, delivery_person_name?,
                      vehicle?, dispatch_note?,
                      delivery_checked_at?, handover_condition?, handover_other?,  -- set by delivery submit
                      delivery_status ('Pending'|'Delivered'), created_by, created_at, updated_at
refill_record_lines   id, record_id, ext_type, brand, capacity, cap_unit, nos, received_condition,
                      nos_picked, nos_handed
refill_record_cyls    id, line_id, idx, accessories text[], work text[], final_condition
refill_record_extra   id, record_id, label, value
refill_record_photos  id, record_id, part ('pickup'|'delivery'), evidence_file_id, taken_at, taken_by, gps_lat, gps_lng
refill_record_ticks   id, record_id, line_id, part ('pickup'|'delivery'), cylinder_idx, condition,
                      ticked_by, ticked_at, gps_lat?, gps_lng?                    -- audit of each field tick
refill_record_settings  next_sr_no, reset_fy, units, lists, alert days, rules
refill_record_access    designation → field / register / edit_after_delivery / export; person overrides
```

Names are typed in the form (free text) but should be **matched to employees** when possible
(`pickup_person_id`, `delivery_person_id`) so the field list can filter by the signed-in user.

### 6.3 RLS and actions

- **field users:** `select` only records where they are the pickup person (pickup list) or delivery person (delivery list),
  and only plan dates within today ± 1 day; only the fields of section 5.1 are returned.
  **No insert / update / delete**; ticks go through two RPCs: `submit_pickup(record_id, lines[])` and
  `submit_delivery(record_id, lines[], handover_condition)`, which write the tick rows and set the result fields.
  Allowed only once per job, only for "today" and "previous day".
- **manager / admin:** full read / write on the register; delete = soft delete with reason;
  after Delivered, edit only with "Edit after delivered".
- Export only with the export tick. Every write → `audit_logs`.
- Notifications (app's existing system): entry with pickup date → pickup person · pickup submitted (esp. short) →
  service manager · dispatch saved → delivery person · delivery submitted → service manager.

---

## 7. Build order in the main app

1. Tables, RLS, Sr. No. sequence, the two submit RPCs.
2. Access: `recordRole` + ticks in `CurrentUser`, Module access screen, menu item (label / link by role), route guards.
3. Register form + server actions (add / update / delete), All Records list + detail.
4. Pickup & Delivery screens on real data (filter by signed-in user, day chips, submit RPCs).
5. Dashboard with Pickup details / Delivery details panels (one RPC), KPIs, charts, attention list.
6. Settings, Import (`refill-records`) and Export.
7. Notifications to pickup / delivery staff and the service manager.
