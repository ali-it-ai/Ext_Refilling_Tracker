# Module: Refilling Tracker (Service department)

**For:** the main app repo `KRA-KPI-system` (The Fire Wala OS).
**Goal:** add this module inside the existing app, under the **Service** department, using the app's own login,
access system, components, database and shell. This file describes **only the module**: what it does, its screens,
fields, rules and data. Build it the same way as the existing **Project Quotation** module.

> A second Service module, **Refilling Record**, is described in `MODULE-REFILLING-RECORD.md`. The two are separate
> modules and share only the extinguisher type list.

---

## 1. What the module does

- **Menu name:** Refilling Tracker. **Page title:** Extinguisher Refilling Tracker.
- **Where:** Service department (`/d/service`) → module card → route **`/refilling`**.
  Menu item: `key: "refilling"`, icon `fire-extinguisher`, blurb "Pickup → refilling → delivery → challan / invoice".
- **Job:** track customers' fire extinguishers sent for refilling: **pickup → refilling → delivery → challan / invoice**,
  with client signature and photo proof at each step.
- **It replaces the printed "CHALLAN / INVOICE" slip book** (MSD Engineering, The Fire Wala). Each slip has a red
  serial number (**S. No.**). The digital form copies the slip field by field (section 4.2).
- **Users:** service technicians (phone, at site), store keeper / office (desktop), accounts (billing),
  service manager / admin (dashboard, settings, access).

---

## 2. House rules this module follows (same as the rest of the app)

- Reuse the app's existing pieces: `components/ui/*`, `PageHeader` / `Section` / `EmptyState` / `ReadOnlyNote`,
  `SectionTabs`, filter chips + search + pager, KPI cards and CSS bar charts from Project Quotation, `lib/format.ts`
  (₹ and IST helpers), `requireUser()` / `CurrentUser`, `lib/import/formats.ts` + `ImportPanel`, `lib/menus.ts`.
- Indian money (`₹45,600`, `₹4.56 L`), IST dates (`03 Dec 2026`), Indian FY (1 April). Hinglish microcopy.
- **Lists:** all filters in the URL, one `q=` search, status chips with counts, "Mere" chip, active-filter chips with ✕,
  "Sab filter hatayein", result line with count (+ ₹ total), 50 rows per page, **gaps shown in red**.
- **Dashboard:** period chips in the URL → KPI row (each card is a link) → CSS-only bar charts → attention list.
  One server-side RPC for the whole dashboard.
- **Excel downloads live only in the Import / Export tab** (no Excel button on the dashboard or other tabs).
- **Money is hidden** from people without the "see rates" right, on screen and in exports. Money screens show the watermark.
- Phone first: 44px tap targets, native `<select>`, one column on phone.
- Every route has `loading.tsx`. Every write goes through a server action with zod validation and `audit_logs`.
  Nothing is hard-deleted: cancel / delete = status change + reason.

---

## 3. Layout and tabs

```
┌ PageHeader ────────────────────────────────────────────────────────────┐
│ SERVICE · MODULE                                                         │
│ Extinguisher Refilling Tracker                                           │
│ Pickup → refilling → delivery → challan / invoice. Sab ek jagah,         │
│ signature aur photo proof ke saath.                                      │
├ SectionTabs ───────────────────────────────────────────── [+ New bill] ─┤
│ Dashboard | All Bills | Photos | T&C Library | Module access |           │
│ Settings | Import / Export                                               │
└──────────────────────────────────────────────────────────────────────────┘
```

| # | Tab | Route | Active when |
|---|---|---|---|
| 1 | Dashboard | `/refilling` | exact path |
| 2 | All Bills | `/refilling/bills` | also `/new`, `/[id]`, `/[id]/edit` |
| 3 | Photos | `/refilling/photos` | |
| 4 | T&C Library | `/refilling/terms` | |
| 5 | Module access | `/refilling/settings/access` | |
| 6 | Settings | `/refilling/settings` | not `/settings/access` |
| 7 | Import / Export | `/refilling/import-export` | |

- **`+ New bill`** (right of the tabs) → `/refilling/bills/new`. Shown only to access level **entry / manager**.
  On phone it shows only the `+` icon.
- **Guard** in `layout.tsx`: access level `none` → `/no-access`.
- **Overdue banner:** if any bill is overdue, a red strip under the app header:
  "⚠ N refilling bills ka payment overdue — follow-up karein →" (→ `/refilling/bills?status=overdue`).
  Merge with the app's existing overdue banner logic.

**Folders**
```
app/(employee)/refilling/
  layout.tsx  loading.tsx  page.tsx (Dashboard)
  bills/page.tsx  bills/new/page.tsx  bills/[id]/page.tsx  bills/[id]/edit/page.tsx
  photos/page.tsx  terms/page.tsx  settings/page.tsx  settings/access/page.tsx  import-export/page.tsx
app/api/refilling/export/bills/route.ts       Excel export
components/refilling/  bill-form.tsx  signature-pad.tsx  choice-chips.tsx  terms-list.tsx
lib/refilling/         queries.ts  period.ts  tabs.ts  constants.ts
lib/refilling-actions.ts                       server actions
```

---

## 4. Screens

### 4.1 Dashboard (`/refilling`)

1. **Period chips** (`?period=`): **This week** (default) · This month · Last month · This FY · Last FY ·
   Custom (two dates + Apply → `?period=custom&from=&to=`). Under them:
   `This week: 30 Nov 2026 – 03 Dec 2026 · tulna: Last week`. Week starts Monday; the comparison period has the same length.
2. **KPI row**: 6 cards (2 per row on phone, 3 on tablet, 6 wide). Each = label · value · sub line ·
   `↗ +12% vs pichla` (green when good, red when bad). The whole card is a link.

   | KPI | Value | Sub line | Up is good | Link |
   |---|---|---|---|---|
   | Cylinders refilled | sum of quantities | "N pichle period me" | yes | bills in period |
   | Bills made | count of slips | "Challan / invoice slips" | yes | bills in period |
   | Billed ₹* | total incl. GST | "Incl. GST" | yes | bills in period |
   | Collected ₹* | paid bills | "Paid bills" | yes | `?status=paid` |
   | Overdue | ₹ (count without money right) | "N invoices · aaj tak" | — | `?status=overdue` |
   | Photo missing | slips with no photo | "Bills without proof" | no | `?photos=missing` |

   *Only with the "see rates" right. Without it, money cards are hidden and charts use cylinder counts.
3. **Charts** (2 columns on desktop, CSS bars, hover shows value):
   - **Billed vs collected**: last 6 months, 2 bars per month (billed `#257de0`, collected `#f47230`), month → list.
   - **Cylinders by type**: ABC / CO2 / DCP / BC / Water / Foam / Modular, each → `?q=<type>`.
   - **Top customers**: top 6 by ₹ (or cylinders), each → `?q=<client>`.
   - **Outstanding ageing**: unpaid bills in 0–30 / 31–60 / 61–90 / 90+ days
     (good `#0aac23` / warn `#fbb315` / serious `#f18a59` / critical `#dc3c3d`).
4. **Attention — kis par kaam karna hai**: one row per issue → bill. S. No. + client + reason badge + status badge.
   Reasons: Payment overdue (red, max 4) · Draft — send nahi hua (max 3) · Delivery pending (max 3) ·
   Signature missing (max 3) · Photo missing (max 2).

### 4.2 New bill / Edit bill (`/refilling/bills/new`, `/refilling/bills/[id]/edit`)

**The form must look like the paper slip**, same order and same labels:

| Slip part | Fields | Input |
|---|---|---|
| Header | Black label **CHALLAN / INVOICE** (bg `#141414`, white bold) | — |
| **S. No.** | next serial, big, Safety Red `#e63b26`, read-only | from DB |
| **Date** | bill date | date, default today |
| **CLIENT DETAILS** | Client Name · Site Name · Site Address (full width) · Contact Person · Contact Number | text; number `inputMode="tel"` |
| **PICKUP DETAILS** (left box) | Date of Pickup · Time · Pickup Type · Pickup By (Technician Name) · Condition at Pickup · Client Signature (At Pickup) · Total No. of Cylinder | date · time · select · select · chips · signature pad · auto total |
| **DELIVERY DETAILS** (right box) | same fields for delivery | hint "Delivery ke waqt bhariye — abhi khaali chhod sakte hain." |
| **Reason for Pickup** | Refilling / Maintenance / Replacement / Other (+ text when Other) | chips, default Refilling |
| **Condition at Pickup** (line under the boxes) | Good / Damaged / Expired / Other (+ text when Other) | chips |
| **EXTINGUISHER TYPE & QUANTITY** | table Sl No. · Type · Size · Quantity, **7 fixed rows**: 1 ABC · 2 CO2 · 3 DCP · 4 BC · 5 Water · 6 Foam · 7 Modular | size = text with suggestions; qty = number |
| Own rows | **"+ Nayi row jodein"** adds a row where the user types type, size, qty (deletable); included in the total | text · text · number |
| **Client Signature** + **Date** | final sign-off | signature pad · date |
| **Remarks (If Any)** | remarks | textarea |
| Photo | "Photo lijiye (pickup ke cylinders) — time + GPS stamp ke saath" | camera input, multiple |
| **Aur jaankari** | free label + value rows ("+ Nayi row jodein") for anything not on the slip | text pairs |
| **Note** (printed) | "✓ Note: Client must sign at both pickup and delivery. This slip will be used for internal record keeping and future reference." | text |
| Buttons | New: **Save** · **Save & print**. Edit: **Update bill** · Cancel · Delete (confirm) | |

Details:
- Condition inside the Pickup / Delivery boxes: **Good / Refurbished / New / Other**.
- Pickup Type: Company pickup · Client drop at office · Transport / courier.
  Delivery Type: Company delivery · Client collects from office · Transport / courier.
- Technician lists = people with the technician designation (list editable in Settings).
- **Total No. of Cylinder** in both boxes = live sum of the Quantity column (footer shows the same).
- Size suggestions: ABC 2/4/6/9 kg · CO2 2/4.5/9 kg · DCP 4/6/9 kg · BC 4/6 kg · Water 9 L · Foam 9/50 L · Modular 5/10 kg.
- Phone: one column; desktop: Pickup and Delivery boxes side by side. Table uses short headers on phone (no side scroll).
- Choice chips = native radio inputs styled as pills.
- No rates on the form: amount / GST is a billing step for accounts (shown on the detail page).
- **Signature pad:** canvas (dashed border, "Yahan sign karwaiye", Clear button), finger or mouse. On save, upload the PNG
  to Storage (evidence files) and store path + time + GPS + signer.

**Form field names** (for the server action):
`date, client_name, site_name, site_address, contact_person, contact_number,`
`pickup_date, pickup_time, pickup_type, pickup_by, pickup_condition, pickup_condition_other, pickup_client_sign,`
`delivery_date, delivery_time, delivery_type, delivery_by, delivery_condition, delivery_condition_other, delivery_client_sign,`
`reason, reason_other, cyl_condition, cyl_condition_other, size_<Type>, qty_<Type>,`
`custom_type_<n>, custom_size_<n>, custom_qty_<n>, extra_label + extra_value (repeated, one pair per row), client_sign, sign_date, remarks`.

### 4.3 All Bills (`/refilling/bills`)

- **Search** `q=`: S. No., client, site, address, contact person / number, technicians, reason, remarks, types.
- **Stage chips:** Sab · Delivery pending · Delivered · Mere.
- **Status chips (counts):** All · Draft · Sent · Paid · Overdue · Cancelled.
- **Gap chips (red):** Signature missing · Photo missing · Contact no. missing.
  Signature missing = pickup sign missing, or delivered without delivery sign, or final sign missing.
- Date range from dashboard links: `from=&to=`.
- **Desktop columns:** S. No. (+ date) · Client / site / contact (red "number missing") · Pickup (date + technician) ·
  Delivery (date + technician, or yellow "Pending") · Cylinders (+ reason) · Amount* · Sign (✓ / red missing) · Status ·
  **Edit / Delete** icons (stacked).
- **Phone:** cards with S. No., status, client, site, date · cylinders · reason · ₹, and a red line listing gaps.
- Sort: S. No. descending. 50 per page.
- Status tones: Draft neutral · Sent blue · Paid green · Overdue red · Cancelled neutral.

### 4.4 Bill detail (`/refilling/bills/[id]`)

- Header: "← Bills", **S. No. 434** (red) + status, sub line "Challan / Invoice · date · entry by <name>".
  Buttons: Edit · Delete · Print / PDF · Photos (N).
- Sections in slip order: Client Details → Pickup | Delivery ("Delivery abhi pending hai" in yellow when empty) →
  Reason & condition | Sign-off (signature ✓ / ✗, remarks) → Extinguisher Type & Quantity (all rows, unused greyed, total) →
  **Billing (accounts)\*** (Amount, GST 18%, Total, watermark) → printed Note.
- Missing values in red.

### 4.5 Photos (`/refilling/photos`)

- Search (S. No., client, technician, type); link "N bills me photo missing →".
- Chips: All · Pickup · Refilling · Delivery · red "GPS missing".
- Grid of cards: photo (4:3) with time stamp, S. No., client, GPS icon (green ok / red missing), stage badge.
  **Add photo** button; delete icon on each photo (only with the "delete photos" right).
- Live camera photos with time + GPS by default; gallery upload only with permission.

### 4.6 T&C Library (`/refilling/terms`)

- Chips: All · Challan · Invoice ("both" shows under both). **Add clause**, Edit → Update, Delete (confirm).
- "Default clauses har naye bill me apne aap judte hain."
- Cards: title, text, applies-to badge, Default / Optional, updated date.
- Starting clauses: Signature at both ends · Refill validity (12 months) · Payment terms (30 days) · Hydro test ·
  Pickup & delivery (3 working days) · Damaged parts.
- Default clauses are attached to each bill automatically (frozen with version) and printed on the PDF.

### 4.7 Module access (`/refilling/settings/access`)

- **Designation-wise access** table: Designation · People · Access level (select) · See rates ₹ · Approve bills · Delete photos.
- Levels: **None** (menu hidden) · **View** (read only) · **Entry** (bill + photo) · **Manager** (all + settings).
- Default: Admin = manager + all · Service manager = manager, rates, approve · Accounts executive = entry + rates ·
  Store keeper = entry · Service technician = entry · Sales executive = view · Site crew = none.
- **Person overrides** (Add / Edit / Delete) for exceptions.
- Only managers / admin can change; every change → `audit_logs`.
- Wire into the app's `CurrentUser`: `refillRole: none | view | entry | manager`, `refillSeeRates`, `refillApprove`,
  `refillDeletePhotos` (same pattern as other modules).

### 4.8 Settings (`/refilling/settings`)

| Card | Fields (default) |
|---|---|
| S. No. | Next S. No. · Reset every FY? (No) · Technicians list (Add / Edit / Delete) |
| Tax & payment | GST % (18) · HSN / SAC (998719) · Payment due days (30) · Overdue alert after (30 days) |
| Refill cycle | Refill validity months (12) · Remind before days (15) · Hydro test every years (3) · Delivery promise days (3) |
| Photo proof | Pickup photo required ✓ · Delivery photo required ✓ · Gallery upload (manager only) ✗ · Time + GPS stamp ✓ · Client signature at pickup and delivery ✓ |

- **S. No. is one series** for challan and invoice (like the printed book), generated in the database, never in the browser.
- Refill cycle feeds the app's **Renewals** module (next refill due per site).
- Save asks for a reason; changes go to `audit_logs`.

### 4.9 Import / Export (`/refilling/import-export`)

**Import** (add to `lib/import/formats.ts`, use `ImportPanel`: check file → show ok / skip per row → confirm):

| Key | Title | Columns (`*` required) |
|---|---|---|
| `refill-bills` | Old slips. One row = one extinguisher type | S. No.* · Date* · Client Name* · Site Name · Site Address · Contact Person · Contact Number · Pickup Date* · Pickup By · Delivery Date · Delivered By · Reason for Pickup · Condition at Pickup · Extinguisher Type* · Size · Quantity* · Remarks |
| `refill-rates` | Refill rate list | Extinguisher Type* · Size* · Rate* · Effective from |
| `refill-terms` | T&C clauses | Title* · Applies to* (challan / invoice / both) · Text* · Default (yes / no) |

Each card has **"Download format (Excel)"**: navy header row (frozen), one example row, and a Notes sheet with allowed values.

**Export** (`/api/refilling/export/bills?from=&to=`): All bills · This FY · This month.
Columns: S. No., Date, Client Name, Site Name, Site Address, Contact Person, Contact Number, Pickup Date / Time / Type / By /
Condition / Client Signed, Delivery Date / Time / Type / By / Condition / Client Signed, Reason, Cylinder Condition,
`<Type> Size` + `<Type> Qty` for all 7 types, Total Cylinders, Client Signed, Remarks, [Amount, GST, Total only with the rates right],
Photos, Status. Log every export in `export_log`.

---

## 5. Data

### 5.1 Fixed lists

```
EXT_TYPES      ABC, CO2, DCP, BC, Water, Foam, Modular          (slip order; shared with Refilling Record)
PICKUP_TYPES   Company pickup, Client drop at office, Transport / courier
DELIVERY_TYPES Company delivery, Client collects from office, Transport / courier
BOX_CONDITIONS Good, Refurbished, New, Other                    (inside pickup / delivery boxes)
REASONS        Refilling, Maintenance, Replacement, Other
CYL_CONDITIONS Good, Damaged, Expired, Other                    (line under the boxes)
BILL_STATUS    draft, sent, paid, overdue, cancelled
PHOTO_STAGE    inward (Pickup), refill (Refilling), delivery (Delivery)
```

Rules: total cylinders = sum of qty · bill total = amount + GST ·
signature missing = pickup unsigned OR (delivered AND delivery unsigned) OR final unsigned ·
overdue = sent and past "payment due days".

### 5.2 Tables (Supabase, adjust to house naming)

```
refill_bills        id, s_no (unique, DB-generated), bill_date, customer_id?, customer_site_id?,
                    client_name, site_name, site_address, contact_person, contact_number,   -- as written on slip
                    reason, reason_other, cyl_condition, cyl_condition_other, remarks,
                    status, amount, gst, created_by, created_at, updated_at
refill_movements    id, bill_id, kind ('pickup'|'delivery'), move_date, move_time, move_type,
                    technician_id, condition, condition_other, total_cylinders
refill_lines        id, bill_id, ext_type, size, qty (> 0), is_custom
refill_extra_rows   id, bill_id, label, value
refill_signatures   id, bill_id, stage ('pickup'|'delivery'|'final'), method ('draw'), evidence_file_id,
                    signer_name, signed_at, gps_lat, gps_lng, captured_by
refill_photos       id, bill_id, stage, evidence_file_id, taken_at, taken_by, gps_lat, gps_lng
refill_terms        id, title, applies_to, text, is_default, version, updated_by, updated_at
refill_bill_terms   bill_id, term_id, term_version
refill_rates        id, ext_type, size, rate, effective_from
refill_settings     next_s_no, reset_fy, gst_pct, hsn_sac, payment_due_days, overdue_after_days,
                    refill_validity_months, remind_before_days, hydro_test_years, delivery_promise_days, photo/sign rules
refill_access       designation → level + ticks; person overrides
```

- RLS on every table; writes through the signed-in user so `audit_logs` applies.
- `s_no` from a DB function that locks the settings row and increments.
- Money columns readable only with the rates right (view / RLS); money filters ignored server-side without it.
- Link `customer_id` / `customer_site_id` to the Customers master when the name matches; keep the slip text as a snapshot.

---

## 6. Build order in the main app

1. Tables, RLS, `s_no` function; seed types and T&C clauses.
2. Access: `refillRole` + ticks in `CurrentUser`, menu item under Service, layout guard.
3. Server actions (`lib/refilling-actions.ts`): create / update / cancel bill, add delivery later, set status,
   upload signatures and photos, terms, settings, access. zod + `useActionState` + field errors.
4. All Bills list, detail and Dashboard (one RPC) on SQL.
5. Print / PDF of the slip in the paper layout (logo, red S. No., both boxes, 7-row table, signatures, note, default T&C).
6. Photos with time / GPS stamp.
7. Import (3 formats) and Export.
8. Link to Renewals (refill due) and Collections (unpaid refilling invoices).

## 7. Confirm with the founder while building

1. Pickup Type / Delivery Type options (section 4.2).
2. Two "Condition at Pickup" fields on the slip (in the box and under it): keep both labels or rename the lower one to "Cylinder condition".
3. S. No.: continue the printed book numbers or start a new series; reset every FY or not.
4. Amount / rate entered on the slip by accounts, or in Collections.
5. Client signature by OTP / WhatsApp link (later): finger signature is built first.
