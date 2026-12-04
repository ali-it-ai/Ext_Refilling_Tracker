# Extinguisher Refilling Tracker: Module Blueprint (to add into The Fire Wala OS)

> I wrote this file on 3 Dec 2026 (updated 4 Dec 2026) from the demo repo `ali-it-ai/ext_refilling_tracker`,
> branch `claude/funny-hamilton-kdckvt`.
> The demo was built from `FIRE-WALA-OS-APP-BLUEPRINT.md` (the main app blueprint).
> **Purpose:** give this file to Claude in the **main app repo (`KRA-KPI-system`)** so it builds the same module there,
> the same way **Project Quotation** is built.
> The demo uses **dummy data only**. No real clients, rates or people are in it. The flame mark of the logo was given by the founder.

---

## 1. What the module is

- **Name in the menu:** "Refilling Tracker". **Page title:** "Extinguisher Refilling Tracker".
- **Department:** **Service** (`/d/service`). It is one module card on the Service department page.
- **Route:** `/refilling`. Browser tab: `<page> · The Fire Wala OS`.
- **What it does:** tracks customers' fire extinguishers sent for refilling, step by step:
  **pickup → refilling → delivery → challan / invoice**. Each job gets a client signature and photo proof.
- **The paper it replaces:** the printed book **"CHALLAN / INVOICE"** (MSD Engineering, The Fire Wala).
  It has a red serial number (S. No.) on each slip. The digital form copies this slip field by field (section 5.2).
- **Users:** service technicians (on the phone, at the site), the store keeper / office (desktop), accounts (billing),
  and the service manager / admin (dashboard, settings, access).

---

## 2. Status: what is done in the demo and what is not

| Part | Status |
|---|---|
| Module shell: tabs + "+ New bill" button | ✅ Done |
| Dashboard (period filter, KPIs, charts, attention list) | ✅ Done. **The founder approved it** ("bhut sahi aur acchi cheez"). Opens on **This week**. No Excel button here. |
| Bill list (filters, chips, paging, phone cards) | ✅ Done |
| Bill detail page | ✅ Done |
| New bill form (the paper slip as a form) | ✅ UI done. **Save is not wired yet** (buttons are disabled). |
| Signature pad (finger / mouse) | ✅ UI done. The PNG goes into a hidden input. Not stored yet. |
| Photos tab | ✅ UI done (placeholder images). Upload is not stored. |
| T&C Library | ✅ UI done (read only). Add / edit not wired. |
| Module access | ✅ UI done (designation table). Save not wired. |
| Settings | ✅ UI done. Save not wired. |
| Import / Export | ✅ "Download format (Excel)" and Excel export **work**. Import (file check + save) is not wired. |
| Database (Supabase tables, RLS) | ❌ Not built. The demo reads `lib/refilling/data.ts` (dummy data). |
| Print / PDF of the slip | ❌ Not built (the button is disabled). |
| OTP / WhatsApp-link client signature | ❌ Proposed only (section 9). |
| Login | ❌ Removed **on purpose** in the demo. The main app's own login and access apply. |

**Founder decisions so far:**
1. The tabs (section 4) are final, in this order.
2. The Dashboard is approved as it is.
3. The **New bill form must look like the paper slip** (section 5.2). This was given as a photo of slip S. No. 436.
4. **No login screen** in the demo, and **no other modules**: only Service → Refilling Tracker
   (all other modules already exist in the main app).
5. Do not deploy the demo anywhere. Preview was shown as screenshots only.
6. (4 Dec) The Dashboard opens on **This week** by default.
7. (4 Dec) Tab 2 is renamed **"All Bills"** (was "Bill (Challan / Invoice)").
8. (4 Dec) **Excel / download options live only in the Import / Export tab.** No Excel button on the Dashboard (or other tabs).
9. (4 Dec) Use the company **flame mark** (orange + teal flame with teal swirl) as the logo. The demo has it at `public/brand/flame.png`.

---

## 3. Stack and house rules (same as the main app)

The module follows the main app blueprint exactly. In short:

- Next.js 16 App Router (`params` / `searchParams` are Promises), React 19, TypeScript, Tailwind CSS 4 (`@theme inline` tokens),
  hand-written shadcn-style `components/ui`, lucide-react icons, `exceljs` for Excel.
- Theme tokens: Deep Navy `#004890` brand, the 4 meaning colours (success / warning / danger / info), Inter font,
  `rounded-xl` cards, `shadow-card`, 44px tap targets on phone, 16px inputs on phone, **native `<select>`**.
- Indian money format (`₹45,600`, `₹4.56 L`, `₹1.23 Cr`), IST dates (`03 Dec 2026`), Indian FY.
- Hinglish microcopy ("Sab filter hatayein", "vs pichla", "Yahan sign karwaiye", "Delivery abhi pending hai").
- **List rules:** every filter lives in the URL, 50 rows per page, one `q=` search box, status chips with counts,
  "Mere" chip, active-filter chips with ✕, "Sab filter hatayein", result line with count + ₹ total,
  **gaps are visible** (light-red cells / red chips for missing data).
- **Dashboard rules:** period presets in the URL → KPI row → CSS-only bar charts (no chart library) → attention list. (Founder rule for this module: Excel exports only in the Import / Export tab, not on the dashboard.)
  Every number is a link to the filtered list.
- **Money is hidden** from people without the "see rates" right (on screen **and** in the Excel export).
- Sensitive money screens show the **watermark** (viewer name + employee code).

**In the main app, reuse what already exists** (do not copy the demo's versions):
`components/ui/*`, `components/page.tsx` (PageHeader, Section, EmptyState, ReadOnlyNote), `components/section-tabs.tsx`,
`lib/format.ts` (`inr`, IST helpers), `lib/rbac` (`requireUser`, `CurrentUser`), `lib/import/formats.ts` + `ImportPanel`,
the Project Quotation dashboard pieces (KpiCard, bars, period filter), `lib/menus.ts`, `lib/departments.ts`.

---

## 4. Module layout and tabs

```
┌ PageHeader ─────────────────────────────────────────────────────────────┐
│ SERVICE · MODULE                                                          │
│ Extinguisher Refilling Tracker                                            │
│ Pickup → refilling → delivery → challan / invoice. Sab ek jagah,          │
│ signature aur photo proof ke saath.                                       │
├ SectionTabs (underline) ──────────────────────────────────── [+ New bill] ┤
│ Dashboard | All Bills | Photos | T&C Library |                            │
│ Module access | Settings | Import / Export                                │
└───────────────────────────────────────────────────────────────────────────┘
```

| # | Tab label (exact) | Route | Tab is active when |
|---|---|---|---|
| 1 | Dashboard | `/refilling` | exact path only |
| 2 | All Bills | `/refilling/bills` | `/refilling/bills` and sub-paths (`/new`, `/[id]`) |
| 3 | Photos | `/refilling/photos` | |
| 4 | T&C Library | `/refilling/terms` | |
| 5 | Module access | `/refilling/settings/access` | |
| 6 | Settings | `/refilling/settings` | but **not** `/refilling/settings/access` |
| 7 | Import / Export | `/refilling/import-export` | |

- **Primary action** (right of the tabs): `+ New bill` → `/refilling/bills/new`. Show it only for access level **entry / manager**.
  On phone it shows only the `+` icon so the tabs keep their room.
- **Guard** in `layout.tsx`: access level `none` → `redirect("/no-access?m=refilling")`.
- Every route has `loading.tsx` → `export { default } from "@/components/page-loading"`.
- **Phone:** the demo's bottom bar shows Dashboard · Bills · New · Photos · More (More = sheet with all 7 tabs).
  In the main app, keep the app's own MobileNav. Optionally add Refilling to it.

**Folder anatomy (same as Project Quotation):**
```
app/(employee)/refilling/
  layout.tsx                guard + PageHeader + SectionTabs + "+ New bill"
  loading.tsx
  page.tsx                  Dashboard
  bills/page.tsx            list
  bills/new/page.tsx        form (server page) → components/refilling/bill-form.tsx (client)
  bills/[id]/page.tsx       detail
  photos/page.tsx
  terms/page.tsx
  settings/page.tsx
  settings/access/page.tsx  "Module access"
  import-export/page.tsx
app/api/refilling/export/bills/route.ts   Excel export
components/refilling/
  bill-form.tsx  signature-pad.tsx  choice-chips.tsx
lib/refilling/
  data.ts (demo only → becomes DB)  queries.ts  period.ts  tabs.ts
lib/refilling-actions.ts   (to build: server actions)
```

---

## 5. Tab by tab

### 5.1 Dashboard (`/refilling`), approved, keep as is

Page order (house rule):

1. **Period chips** (in the URL as `?period=`): **This week** (default, plain `/refilling`) · This month (`?period=month`) · Last month ·
   This FY · Last FY · Custom (Custom shows two date inputs + Apply, as `?period=custom&from=&to=`).
   **No Excel button on the Dashboard**: all download / export options are only in the Import / Export tab.
   Below the chips, a small line: `This week: 30 Nov 2026 – 03 Dec 2026 · tulna: Last week`.
   The week starts on Monday. The previous period has the same length as the current one.
2. **KPI row**: 6 cards (2 per row on phone, 3 on tablet, 6 on wide screens). Each card = label · big value · sub line ·
   delta `↗ +12% vs pichla` (green if good, red if bad). **The whole card is a link.**

   | KPI | Value | Sub line | Up is good? | Link |
   |---|---|---|---|---|
   | Cylinders refilled | sum of quantities in the period | "N pichle period me" | yes | bills list for the period |
   | Bills made | count of slips | "Challan / invoice slips" | yes | bills list for the period |
   | Billed* | ₹ total incl. GST (short: ₹4.56 L) | "Incl. GST" | yes | bills list for the period |
   | Collected* | ₹ of paid bills | "Paid bills" | yes | `?status=paid` + period |
   | Overdue | ₹ (or count without money right) | "N invoices · aaj tak" | — | `?status=overdue` |
   | Photo missing | count of slips with no photo | "Bills without proof" | **no** | `?photos=missing` + period |

   *Only for people with the "see rates" right. Without it, money cards are hidden and charts use cylinder counts.
3. **Chart grid** (2 columns on desktop), plain HTML/CSS bars, hover shows the exact value:
   - **Billed vs collected:** last 6 months, two columns per month (billed `#257de0`, collected `#f47230`).
     Each month links to the list for that month.
   - **Cylinders by type:** ranked bars for ABC / CO2 / DCP / BC / Water / Foam / Modular. Each links to `?q=<type>`.
   - **Top customers:** top 6 by ₹ (or cylinders). Each links to `?q=<client>`.
   - **Outstanding ageing:** unpaid (sent + overdue) bills in buckets 0–30 / 31–60 / 61–90 / 90+ days,
     coloured good `#0aac23` / warn `#fbb315` / serious `#f18a59` / critical `#dc3c3d`.
4. **Attention list ("Attention — kis par kaam karna hai")**: one row per issue, linking to the bill. Each row shows
   S. No. + client + a reason badge + a status badge. Reasons: *Payment overdue* (red, max 4), *Draft — send nahi hua* (max 3),
   *Delivery pending* (max 3), *Signature missing* (max 3), *Photo missing* (max 2).

In the main app: build it as **one server-side RPC** for the dashboard (house rule), not many queries.

**App-level banner:** if any bill is overdue, a red strip shows under the header:
"⚠ N refilling bills ka payment overdue — follow-up karein →" (links to `?status=overdue`).
In the main app, merge this with the existing "Overdue" banner logic.

### 5.2 All Bills (challan / invoice slips)

#### New bill form (`/refilling/bills/new`): **must look like the paper slip**

The paper slip (photo of S. No. 436) has these parts. The form keeps the **same order and the same labels**:

| Paper part | Form field(s) | Input |
|---|---|---|
| Header "CHALLAN / INVOICE" | Black label `CHALLAN / INVOICE` (bg `#141414`, white bold) | — |
| **S. No.** (red number) | Next serial number, shown big in Safety Red `#e63b26`, read-only | auto |
| **Date** | `date` | date, default today (IST) |
| **CLIENT DETAILS** | Client Name · Site Name · Site Address (full width) · Contact Person · Contact Number | text; Contact Number `inputMode="tel"` |
| **PICKUP DETAILS** (left box) | Date of Pickup · Time · Pickup Type · Pickup By (Technician Name) · Condition at Pickup · Client Signature (At Pickup) · Total No. of Cylinder | date · time · select · select · chips · signature pad · auto total |
| **DELIVERY DETAILS** (right box) | Date of Delivery · Time · Delivery Type · Delivered By (Technician Name) · Condition at Delivery · Client Signature (At Delivery) · Total No. of Cylinder | same as pickup. Hint: "Delivery ke waqt bhariye — abhi khaali chhod sakte hain." |
| **Reason for Pickup** | Refilling / Maintenance / Replacement / Other (+ text box when Other) | chips, default Refilling |
| **Condition at Pickup** (line under the boxes) | Good / Damaged / Expired / Other (+ text box when Other) | chips |
| **EXTINGUISHER TYPE & QUANTITY** | Table with **7 fixed rows**: Sl No. · Type of Fire Extinguisher · Size · Quantity | Size = text with suggestions (datalist); Quantity = number |
| Rows (exact order) | 1 ABC · 2 CO2 · 3 DCP · 4 BC · 5 Water · 6 Foam · 7 Modular | |
| **Client Signature** + **Date** | final sign-off | signature pad · date |
| **Remarks (If Any)** | `remarks` | textarea |
| (digital only) Photo | "Photo lijiye (pickup ke cylinders) — time + GPS stamp ke saath" | `<input type=file accept=image/* capture=environment multiple>` |
| **Note** (printed) | "✓ Note: Client must sign at both pickup and delivery. This slip will be used for internal record keeping and future reference." | text |
| Buttons | **Save** · **Save & print** | disabled in demo |

Details:
- **Condition at Pickup / Delivery** (inside the boxes): Good / Refurbished / New / Other. The paper prints these options under the label.
- **Pickup Type options** (my guess, *founder to confirm*): Company pickup · Client drop at office · Transport / courier.
- **Delivery Type options** (my guess, *founder to confirm*): Company delivery · Client collects from office · Transport / courier.
- **Technician** dropdowns come from a list in Settings (in the main app: people with the technician designation).
- **Total No. of Cylinder** in both boxes = live sum of the Quantity column (client-side state). The table footer shows the same Total.
- **Size suggestions** per type: ABC 2/4/6/9 kg · CO2 2/4.5/9 kg · DCP 4/6/9 kg · BC 4/6 kg · Water 9 L · Foam 9/50 L · Modular 5/10 kg.
- The paper has **two "Condition at Pickup"** fields (one in the box, one line below). Both are kept with the paper's labels.
  The detail page labels the lower one "Condition at Pickup" under "Reason & condition". *Founder may rename one.*
- Layout: one column on phone; Pickup and Delivery boxes side by side on desktop (`lg:grid-cols-2`).
  On phone, the type table uses short headers ("Sl", "Type", "Qty") so nothing scrolls sideways.
- Choice chips are **native radio inputs styled as pills** (big tap targets, work without JS styling issues).
- The demo hides rates from the form. Rates / amount are a **billing** step for accounts (see the detail page).

**Signature pad** (`components/refilling/signature-pad.tsx`): an HTML canvas (h-24, dashed border, white), drawn with pointer events
(finger or mouse, `touch-none`), placeholder "Yahan sign karwaiye", a "Clear" button. On pointer-up it writes a PNG data URL into a
hidden input (`pickup_client_sign`, `delivery_client_sign`, `client_sign`). In the main app, upload the PNG to Supabase Storage
(evidence files) and keep only the path + time + GPS + signer type in the table.

**Form field names used in the demo** (keep them for the server action):
`date, client_name, site_name, site_address, contact_person, contact_number,`
`pickup_date, pickup_time, pickup_type, pickup_by, pickup_condition, pickup_condition_other, pickup_client_sign,`
`delivery_date, delivery_time, delivery_type, delivery_by, delivery_condition, delivery_condition_other, delivery_client_sign,`
`reason, reason_other, cyl_condition, cyl_condition_other, size_<Type>, qty_<Type> (Type = ABC|CO2|DCP|BC|Water|Foam|Modular),`
`client_sign, sign_date, remarks`.

#### Bill list (`/refilling/bills`)

- **Search** (`q=`): matches S. No., client name, site name, site address, contact person, contact number, both technicians,
  reason, remarks, extinguisher types. Placeholder: "S. No., client, site, contact, technician…".
- **Stage chips:** Sab · Delivery pending (count) · Delivered (count) · Mere (`mine=1`).
  (`stage=pending` = no delivery yet; `stage=delivered` = delivery filled.)
- **Status chips with counts:** All · Draft · Sent · Paid · Overdue · Cancelled (`status=`).
- **Gap chips (red):** Signature missing (`sign=missing`) · Photo missing (`photos=missing`) · Contact no. missing (`mobile=missing`).
  "Signature missing" = pickup sign missing, **or** delivery done but delivery sign missing, **or** final client sign missing.
- Date range from dashboard links: `from=YYYY-MM-DD&to=YYYY-MM-DD`.
- Active-filter chips with ✕ + "Sab filter hatayein". Result line: "**128** bills · total **₹8,66,442**" (₹ only with money right).
- **Desktop table columns:** S. No. (bold brand link + date under it) · Client / site / contact (client · site, then person · number;
  a missing number shows a red "number missing" pill) · Pickup (date + technician) · Delivery (date + technician, or a yellow
  "Pending" badge) · Cylinders (count + reason under it, right-aligned) · Amount* · Sign (✓ or a red "missing" cell) · Status badge.
- **Phone:** cards: "S. No. 436" + status (or "Delivery pending") · client · site · `date · N cylinders · reason · ₹` · red line listing gaps.
- Sorted by **S. No. descending** (newest slip first). 50 per page, Prev / Next.
- Status badge tones: Draft = neutral · Sent = blue · Paid = green · Overdue = red · Cancelled = neutral.

#### Bill detail (`/refilling/bills/[id]`)

- Header: "← Bills", title **"S. No. 434"** (number in Safety Red) + status badge,
  sub line "Challan / Invoice · 03 Dec 2026 · entry by <name>". Buttons: Print / PDF (to build), Photos (N) → photos tab filtered by S. No.
- Sections laid out like the paper: **Client Details** (2 columns) → **Pickup Details** | **Delivery Details**
  (delivery box shows "Delivery abhi pending hai" in yellow when empty) → **Reason & condition** | **Sign-off**
  (Client Signature ✓ Signed / ✗ Missing, Remarks) → **Extinguisher Type & Quantity** (all 7 rows, unused rows greyed with "—",
  total in the footer) → **Billing (accounts)*** (Amount, GST 18%, Total, with watermark) → the printed Note.
- Missing values show in red (e.g. Contact Number "Missing", condition other than Good).

### 5.3 Photos (`/refilling/photos`)

- Search (S. No., client, technician, type). Link on the right: "N bills me photo missing →" (to the bill list filter).
- Stage chips with counts: All · Pickup · Refilling · Delivery (`stage=inward|refill|delivery`) · red "GPS missing" (`gps=missing`).
- Grid of cards (2 / 3 / 4 / 5 columns): image (4:3) with a time stamp overlay ("03 Dec, 10:00 am"), "S. No. 436",
  client, GPS icon (green pin = GPS ok, red crossed pin = missing), stage badge (Pickup = blue, Refilling = yellow, Delivery = green).
- Rule from the main app: **evidence by default**: live camera photos stamped with time, GPS and site; gallery upload is a privilege.

### 5.4 T&C Library (`/refilling/terms`)

- Chips: All · Challan · Invoice (a clause for "both" shows under both). Button "+ New clause" (to wire).
- Line: "**Default** clauses har naye bill me apne aap judte hain. Bill banate waqt hata ya jod sakte hain."
- Cards (2 columns): number + title, edit icon, clause text, badges "Challan + Invoice / Challan / Invoice",
  "Default" (green) or "Optional", "Updated <date>".
- Demo clauses: Signature at both ends (the slip's printed Note) · Refill validity (12 months) · Payment terms (30 days) ·
  Hydro test · Pickup & delivery (3 working days) · Damaged parts.
- Note: the T&C picker was **removed from the New bill form** to keep it identical to the paper. Default clauses get attached
  automatically (print / PDF).

### 5.5 Module access (`/refilling/settings/access`)

- Card "Designation-wise access": "Rule designation par lagta hai; us designation ke sab log inherit karte hain. Person-level override alag se dikhega."
- Table: Designation · People · Access level (native select) · See rates ₹ · Approve bills · Delete photos (checkboxes).
- Levels: **None** (menu nahi dikhega) · **View** (sirf dekh sakte hain) · **Entry** (bill + photo bana sakte hain) · **Manager** (sab kuch + settings).
- Demo rows: Admin = manager + all ticks · Service manager = manager, rates, approve · Accounts executive = entry + rates ·
  Store keeper = entry · Service technician = entry · Sales executive = view · Site crew = none.
- Card "Person overrides" (exception list; empty: "Koi override nahi hai.").
- Only managers can edit; others see it disabled with "Sirf Manager access badal sakte hain." Every change → `audit_logs`.
- In the main app: add `refillRole: none|view|entry|manager` and `refillSeeRates`, `refillApprove`, `refillDeletePhotos`
  to `CurrentUser` (`lib/rbac`), the same way `pqRole` / `imRole` work.

### 5.6 Settings (`/refilling/settings`)

Four cards (policy values live in settings, not code), "Save settings" at the bottom ("Change ke saath reason likhna hoga"):

| Card | Fields (demo default) |
|---|---|
| S. No. (slip numbering) | Next S. No. (437) · Reset every FY? (No — chalta rahe / Yes — 1 April se 1) · Technicians list (comma list) |
| Tax & payment | GST % (18) · HSN / SAC code (998719) · Payment due days (30) · Overdue alert after (15 / **30** / 45 days) |
| Refill cycle | Refill validity months (12) · Remind before days (15) · Hydro test every years (3) · Delivery promise days (3) |
| Photo proof | Pickup photo zaroori ✓ · Delivery photo zaroori ✓ · Gallery se upload allow (sirf manager) ✗ · Photo par time + GPS stamp ✓ · Pickup + delivery dono par client signature zaroori ✓ |

- **S. No. is one series** for both challan and invoice, like the printed book. The demo continues from 309 to 436, so the next is 437.
  In the main app, generate it in the database (sequence / locked counter row), never in the browser.
- "Refill cycle" should feed the main app's **Renewals** module (next refill due date per site).

### 5.7 Import / Export (`/refilling/import-export`)

**Import** (3 cards). Each card has: title, one line, column list (`*` = required), **"Download format (Excel)"** (works),
a file picker (.xlsx), and "Check file" (to wire). Note: "Pehle file check hogi — har row ka "ok / skip + kyun" dikhega, phir confirm karke import."

| Key | Title | Columns |
|---|---|---|
| `refill-bills` | Old slips (opening data). One row = one extinguisher type. | S. No.* · Date* · Client Name* · Site Name · Site Address · Contact Person · Contact Number · Pickup Date* · Pickup By · Delivery Date · Delivered By · Reason for Pickup · Condition at Pickup · Extinguisher Type* · Size · Quantity* · Remarks |
| `refill-rates` | Refill rate list | Extinguisher Type* · Size* · Rate* · Effective from |
| `refill-terms` | T&C clauses | Title* · Applies to* (challan / invoice / both) · Text* · Default (yes / no) |

The format file: one sheet with a navy header row (white bold text, frozen), one example row, and a "Notes" sheet
("* = zaroori column…" plus allowed values). In the main app, **add these 3 formats to `lib/import/formats.ts`** and use the existing `ImportPanel`.

**Export** (3 link cards): All bills · This FY bills (from 1 Apr) · This month bills, all through `/api/refilling/export/bills?from=&to=`.
Export columns: S. No., Date, Client Name, Site Name, Site Address, Contact Person, Contact Number, Pickup Date / Time / Type / By /
Condition / Client Signed, Delivery Date / Time / Type / By / Condition / Client Signed, Reason for Pickup, Cylinder Condition,
`<Type> Size` + `<Type> Qty` for all 7 types, Total Cylinders, Client Signed, Remarks, [Amount, GST, Total only with the money right],
Photos, Status. Log every export in `export_log`.

---

## 5.9 Update (5 Dec): CRUD and own rows

- **All Bills**: each row has Edit (pencil → `/refilling/bills/[id]/edit`) and Delete (bin, confirm dialog). The bill
  detail page has Edit and Delete. "+ New bill" is the Add.
- **Edit bill** reuses the New bill form, pre-filled, with **Update bill**, Cancel and Delete.
- **Extinguisher Type & Quantity**: the 7 slip rows stay fixed; **"+ Nayi row jodein"** adds a row where the user types
  their own type, size and qty (deletable). The total includes it. Posted as `custom_type_*`, `custom_size_*`, `custom_qty_*`.
- **Aur jaankari** box: free label + value rows ("+ Nayi row jodein") for anything not on the slip.
- **T&C Library**: Add clause, Edit → Update, Delete (confirm).
- **Photos**: "Add photo" button and a delete bin on each photo.
- **Settings**: the Technicians list is an editable list (Add / Edit / Update / Delete).
- **Module access**: Person overrides with Add override, Edit → Update, Delete.
- Shared components: `components/crud.tsx`, `components/overrides-editor.tsx`, `components/refilling/terms-list.tsx`.
  In the demo they only change local state or show a "Demo" toast.

## 6. Data model

### 6.1 Shapes used in the demo (`lib/refilling/data.ts`)

```ts
EXT_TYPES      = ["ABC","CO2","DCP","BC","Water","Foam","Modular"]           // slip order
PICKUP_TYPES   = ["Company pickup","Client drop at office","Transport / courier"]
DELIVERY_TYPES = ["Company delivery","Client collects from office","Transport / courier"]
BOX_CONDITIONS = ["Good","Refurbished","New","Other"]                         // inside pickup/delivery boxes
REASONS        = ["Refilling","Maintenance","Replacement","Other"]
CYL_CONDITIONS = ["Good","Damaged","Expired","Other"]                         // line under the boxes
BillStatus     = "draft" | "sent" | "paid" | "overdue" | "cancelled"

Movement = { date, time, type, technician, condition: BoxCondition, clientSigned: boolean, totalCylinders }
Bill = {
  id, sNo, date,
  clientName, siteName, siteAddress, contactPerson, contactNumber | null,
  pickup: Movement, delivery: Movement | null,          // null = delivery pending
  reason, cylCondition, lines: { type, size, qty }[],
  clientSigned, remarks,
  amount, gst, status, photos, createdBy                 // billing + meta
}
Photo  = { id, billId, sNo, customer, stage: "inward"|"refill"|"delivery", type, takenAt, takenBy, gps }
Term   = { id, title, appliesTo: "challan"|"invoice"|"both", text, isDefault, updatedAt }
```
Helpers: `cylinders(b)` = sum of qty, `billTotal(b)` = amount + gst,
`signMissing(b)` = pickup unsigned || (delivered && delivery unsigned) || final unsigned.
"Overdue" in the demo = status sent and older than 30 days (in the main app: due date from Settings → Payment due days).

### 6.2 Suggested Supabase tables for the main app (proposal, adjust to house naming)

```
refill_bills          id uuid pk, s_no int unique not null, bill_date date,
                      customer_id → customers (nullable), customer_site_id → customer_sites (nullable),
                      client_name, site_name, site_address, contact_person, contact_number,   -- snapshot as written on slip
                      reason text check (...), reason_other, cyl_condition text check (...), cyl_condition_other,
                      remarks, status text check (draft|sent|paid|overdue|cancelled),
                      amount numeric, gst numeric, created_by → profiles, created_at, updated_at
refill_movements      id, bill_id → refill_bills, kind ('pickup'|'delivery'), move_date, move_time,
                      move_type, technician_id → profiles, condition, condition_other, total_cylinders
refill_lines          id, bill_id, ext_type text check (7 types), size text, qty int check (qty > 0)
refill_signatures     id, bill_id, stage ('pickup'|'delivery'|'final'), method ('draw'|'otp'|'link'),
                      evidence_file_id → evidence_files (PNG), signer_name, signer_phone,
                      signed_at, gps_lat, gps_lng, captured_by → profiles
refill_photos         id, bill_id, stage ('inward'|'refill'|'delivery'), evidence_file_id, taken_at, taken_by, gps_lat, gps_lng
refill_terms          id, title, applies_to, text, is_default, version, updated_by, updated_at
refill_bill_terms     bill_id, term_id, term_version                       -- terms frozen on the bill
refill_rates          id, ext_type, size, rate, effective_from         -- maker–checker like Item Master
refill_settings       single row (or company_settings keys): next_s_no, reset_fy, gst_pct, hsn_sac,
                      payment_due_days, overdue_after_days, refill_validity_months, remind_before_days,
                      hydro_test_years, delivery_promise_days, photo/sign rules
refill_access         designation → level + ticks; person overrides table (same pattern as other modules)
```
- RLS on every table. All writes through the signed-in user's client so `audit_logs` always applies. Nothing is deleted:
  cancel = status `cancelled` + reason.
- `s_no` comes from the DB (function that locks the settings row and increments) so two technicians never get the same number.
- Money columns (`amount`, `gst`, `refill_rates`) readable only with the rates right (RLS / view), and filters on them are ignored server-side.
- Link `customer_id` / `customer_site_id` to the main **Customers** master when the name matches. Keep the slip's text as a snapshot.

---

## 7. What to build next in the main app (in order)

1. Tables + RLS + `s_no` function (section 6.2). Seed the 7 extinguisher types and the T&C clauses.
2. `lib/refilling-actions.ts`: `createBill` (zod validation of the form fields in 5.2, upload signatures/photos, save draft),
   `addDelivery` (fill the delivery box later), `setStatus`, `cancelBill(reason)`, settings / access / terms actions.
   Use `ActionForm` + `useActionState` + `<Field>` errors like other modules.
3. Wire the **Bill list / detail / dashboard** to SQL (one RPC for the dashboard).
4. **Print / PDF** of the slip with `@react-pdf/renderer`, in the paper's layout (logo, S. No. in red, both boxes, 7-row table,
   signatures, note), under `(print)/`. Add "Save & print".
5. Delivery flow: an "Add delivery" button on the detail page when delivery is pending (same box as the form).
6. Photos: real upload with time/GPS stamp; gallery only with the right.
7. Import (check → confirm) for the 3 formats.
8. Signatures by OTP / WhatsApp link (section 9), once approved.
9. Feed **Renewals** (next refill due) and **Collections** (unpaid refilling invoices).

---

## 8. Demo-only things (do NOT copy into the main app)

- `lib/session.ts`: a fixed demo admin user (no login). Use the main app's `requireUser()` / `CurrentUser`.
- `lib/refilling/data.ts`: dummy data from a seeded random generator (fixed "today" = 3 Dec 2026). Replace with DB queries.
- `lib/menus.ts` / `components/app-nav.tsx` / `components/app-header.tsx` / `components/logo.tsx`: a cut-down shell with only
  Service → Refilling Tracker. The main app already has its own logo (`public/brand/logo.png`); keep that. In the main app, add one menu item to the **Service** department in
  `lib/menus.ts` (`key: "refilling"`, label "Refilling Tracker", icon `fire-extinguisher`, blurb "Pickup → refilling → delivery → challan / invoice")
  and a line in `lib/departments.ts`.
- The demo's copies of `components/ui/*`, `section-tabs`, `filters`, `dashboard`, `display-menu`: use the main app's own.

---

## 9. Signature plan (discussed, **not built**, founder to choose)

Question from the founder: "When it becomes an e-bill, how will the client and the bill maker sign?"

**Bill maker (technician / office):** no hand signature needed. **The login is the signature**: on save, stamp
"Pickup by: <name> (<employee code>) · <date, time> · GPS". Optional: each person saves a drawn signature once in their profile,
and it is printed on every PDF they make.

**Client: three ways, chosen per situation:**
1. **Client is present → finger signature** on the technician's phone. Already in the form. Store with time + GPS.
2. **Client does not want to touch the phone → OTP** sent to the Contact Number. The technician types the OTP.
   The bill shows "Client ne OTP se confirm kiya — 98xxxx5669 · 10:35 am".
3. **Client is not there (guard handed over, client dropped at office) → WhatsApp / SMS link** to a public page
   `/c/r/[token]` (no login, like the app's other `/c/...` customer pages). The client sees the slip and taps
   "Sahi hai — Sign karein" (draw or OTP). Until then the bill stays in the "Signature missing" list.

**On the PDF / e-bill:** the pickup, delivery and final signature places show the drawn sign **or** "OTP se confirm" with
time and number, plus the maker's name / code / time stamp.

**Cost note:** OTP and WhatsApp need a paid SMS / WhatsApp Business provider (cost per message). The finger signature and the login
stamp cost nothing. **Recommendation:** build 1 + the maker stamp first. Add 2 and 3 later.

---

## 10. Open questions for the founder

1. Pickup Type and Delivery Type options: are the guesses in 5.2 right?
2. The two "Condition at Pickup" fields: rename one (e.g. "Cylinder condition")?
3. Signature plan (section 9): which ways to build now?
4. Should the amount / rate be entered on the same slip (by accounts) or in Collections?
5. S. No.: continue the printed book's numbers (next 437) or start a new digital series? Reset every FY?
6. Does "Bills made" count challans and invoices together (one slip = both), or will a challan later become a separate invoice?

---

## 11. Prompt to use in the MAIN app repo

> Read `docs/REFILLING-TRACKER-BLUEPRINT.md` (this file) and the main blueprint. Add a new module
> **"Refilling Tracker"** under the **Service** department at `/refilling`, built exactly like **Project Quotation**
> (layout guard + SectionTabs + "+ New bill", loading.tsx per route, list/filter and dashboard house rules).
>
> - Tabs, in this order: Dashboard · All Bills · Photos · T&C Library · Module access · Settings · Import / Export (section 4).
> - The **New bill form must match the paper CHALLAN / INVOICE slip** field by field (section 5.2), including the 7 fixed
>   extinguisher rows, Pickup and Delivery boxes, Reason, Condition, finger signature pads, Remarks and the Note.
> - Build the Dashboard as specified in 5.1 (opens on This week, period filter in the URL, 6 KPI cards with "vs pichla", CSS-only bars,
>   attention list, no Excel button), with one RPC. All Excel downloads live only in the Import / Export tab.
> - Create the Supabase tables in 6.2 with RLS, audit logging, a DB-generated S. No., and money hidden without the rates right.
> - Add `refillRole` + ticks to `CurrentUser`, a "Module access" tab, Settings values in the DB, and the 3 import formats to `lib/import/formats.ts`.
> - Reuse the app's existing components and helpers (section 3). Do not copy the demo's shell, session or dummy data (section 8).
> - Ask me the open questions in section 10 before building signatures by OTP / link, or print / PDF.
