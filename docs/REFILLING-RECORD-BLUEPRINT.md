# Refilling Record: Module Blueprint (to add into The Fire Wala OS)

This is the second Service module, after **Refilling Tracker** (see `docs/REFILLING-TRACKER-BLUEPRINT.md`).
It uses the same stack, theme, logo, house rules and shell, so read that file first. This file covers only
what is new.

## 1. What the module is

A **register** for each refilling job. One record follows the whole process, split into **3 parts**. Each part
belongs to different people:

| Part | Who | What they do | Can edit? |
| --- | --- | --- | --- |
| **1 · Pickup** (requirement) | Sales | Client name, address, contact person, contact number, and the extinguishers needed (type, brand, capacity, NOS, condition) | Yes, until pickup |
| **1 · Pickup** (checklist) | Pickup person, on the phone | Sees the requirement as a checklist and **only ticks** each cylinder as it is picked up | **No**: ticks + remark only |
| **1 · Pickup** (report) | Sales | Sees "lena tha vs mila" (required vs picked), built from the ticks | Read-only |
| **2 · Service** | Service manager | Accessories, powder, technician, work and final condition per cylinder. Can also fix the cylinder rows | **Yes, everything** |
| **3 · Delivery** (dispatch) | Service manager | Dispatch date, client representative, delivery person, vehicle, note | Yes |
| **3 · Delivery** (checklist) | Delivery person, on the phone | Sees the dispatch details, **ticks** each cylinder handed over, and ticks the condition during dispatch / handover (Ok / Good / Other) | **No**: ticks + condition only |
| **3 · Delivery** (status) | Service manager | Changes Delivery status to **Delivered**. If not delivered, it stays **Pending** | Yes |

Stages of a record: **Pickup pending → Service pending → Dispatch pending → Out for delivery → Delivered**.

- Route: `/refilling-record`, under **Service** in the sidebar (icon `notebook-tabs`).
- Header: eyebrow "Service · Module", title "Refilling Record", SectionTabs, and a **+ New requirement** button.
- Every screen shows a small role tag ("Sales", "Pickup person · phone", "Service manager", "Delivery person · phone").
- Each record page has a 3-step bar (1 · Pickup, 2 · Service, 3 · Delivery) that links to each part.

## 2. Status in the demo

| Done (UI, dummy data) | Not done |
| --- | --- |
| All tabs, the 3 parts with their forms and phone checklists, queues, All Records, detail page, Add / Edit / Update / Delete buttons, Excel export, import format | Saving to a DB (buttons only show a "Demo" message), real role checks, notifications to phones, real import |

## 3. Tabs (in this order)

| Tab | Route | Notes |
| --- | --- | --- |
| Dashboard | `/refilling-record` | Opens on **This week** |
| Pickup | `/refilling-record/pickup` | Queue + `/pickup/new`, `/pickup/[id]`, `/pickup/[id]/edit` |
| Service | `/refilling-record/service` | Queue + `/service/[id]` |
| Delivery | `/refilling-record/delivery` | Queue + `/delivery/[id]` |
| All Records | `/refilling-record/records` | Full register with filters; `/records/[id]` shows all 3 parts |
| Module access | `/refilling-record/settings/access` | Ticks per part |
| Settings | `/refilling-record/settings` | |
| Import / Export | `/refilling-record/import-export` | The only place with Excel buttons |

Phone bottom bar in this module: Dashboard · Pickup · Service · Delivery · More.

Each queue tab has search, view chips with counts, a table (desktop) and cards (phone):

- **Pickup**: Pickup pending · Kam mile (short, red) · Picked.
- **Service**: Service pending · Repair needed (red) · Serviced.
- **Delivery**: Dispatch pending · Out for delivery · Checklist done, status badlein (red) · Delivered.

## 4. Part 1 · Pickup

### 4.1 Requirement form (Sales): `/pickup/new`, edit at `/pickup/[id]/edit`

| Box | Fields |
| --- | --- |
| 1 Client details | Requirement date (today), Sales person (logged-in name), Client name (with client suggestions), Address, Contact person, Contact number |
| 2 Extinguisher requirement | One row per type: **Type** (ABC, CO2, DCP, BC, Water, Foam, Modular, or "+ Naya type (khud likhein)"), **Brand** (free text with suggestions), **Capacity + unit** (kg / litre), **NOS**, **Condition** (Ok / Damaged / Leaking, as the client says). "+ Nayi row jodein", delete row, live total NOS |
| 3 Pickup kaun karega | Our team (name is typed) / Client office me dega; a note for the pickup person; free extra rows |

Buttons: **Add & pickup ko bhejo**; in edit mode **Update requirement**, Cancel, **Delete**. Once the pickup is done,
Sales can no longer edit it; changes then happen in Service.

### 4.2 Pickup checklist (pickup person, phone): `/pickup/[id]`

- Box 1, Requirement: read-only client details (tap-to-call number), pickup person, Sales note.
- Box 2, Pickup checklist: one card per row, e.g. "CO2 · 4.5 kg · FlameStop, Lene hain: 5 NOS, Condition: Damaged".
  - Under it there is one big numbered tick button per cylinder, plus a "Sab mile" shortcut and a live "3 / 5" count.
  - Two extra ticks: "Cylinders ki photo li", "Client ko pickup slip / receipt di".
  - A remark for Sales, then **Pickup complete — Sales ko bhejo**.
  - The bottom shows "Mile: 7 / 8 · 1 kam".
- Box 3, Pickup report (Sales): a table of Type · Brand · Lena tha · Mila · Kam, with red cells where short.

## 5. Part 2 · Service (service manager): `/service/[id]`

- A read-only "Pickup se" card: client, picked date / person, kam mile, pickup remark.
- Box 1, Cylinders (pickup se aaye): the same rows as the requirement, filled with the **picked** NOS.
  - Fully editable: type, brand, capacity, unit, NOS, condition received.
  - Rows can be added and deleted.
- Box 2, Refilling / service:
  - Refilling date, Total powder used + unit (kg / g / litre), Name of technician (typed).
  - For each row there is a card with a **"Sab N cylinders par"** shortcut.
  - Then one line per cylinder: **Accessories used** (Gauge, Hose, Valve, Ring, Belt), **Work performed** (Cleaning, Painting, Valve replace, Leak test, Refilling), and **Final condition** (Ok / Repair needed). Accessories and work are multi-select.
  - "+ Naya accessory" / "+ Naya work" add the manager's own options. Free extra rows are available.
- Buttons: **Save service** (first time) or **Update service**, and Cancel.
- If the pickup has not happened yet, the page shows "Pickup abhi nahi hua" with a link to Pickup.

## 6. Part 3 · Delivery: `/delivery/[id]`

1. **Dispatch & handover entry** (service manager):
   - Shows "Dene hain: …" (rows with picked NOS) and the repair-needed count.
   - Fields: Dispatch date, Client representative (defaults to the contact person), Delivery person (typed), Vehicle, Note.
   - Button: **Dispatch karein — delivery ko bhejo** / **Update dispatch**.
2. **Delivery checklist** (delivery person, phone):
   - Read-only client card and dispatch details.
   - One tick button per cylinder with "Sab diye".
   - Extra ticks: "Client representative ko handover kiya", "Client ka sign / OTP liya".
   - **Cylinder ki condition (dispatch / handover ke waqt)**: Ok / Good / Other (Other opens a text box). Remark.
   - Button: **Delivery checklist complete**.
3. **Delivery status** (service manager): shows whether the checklist is done and any cylinders not handed over. Pills
   Delivered / Pending + **Update status**.

Boxes 2 and 3 show "Dispatch hone ke baad" until the dispatch is saved.

## 7. All Records, detail and Dashboard

- **All Records**:
  - Search.
  - Status chips: All / Pending / Delivered / Mere.
  - Stage chips with counts, plus red chips **Kam mile** and **Repair needed**.
  - Filters panel: type, condition, technician, pickup by, requirement date.
  - Table: Sr. No. + requirement date · Client · Cylinders · 1 · Pickup (date, short in red) · 2 · Service (date, technician, repair in red) · 3 · Delivery (dispatch date, rep, condition) · Stage · Edit / Delete.
  - Edit opens the part the record is in.
- **Detail** `/records/[id]`: the 3-step bar, then 3 read-only boxes (Pickup, Service with the per-cylinder table showing lena / mile / accessories / work / final, Delivery). Each box has an "… kholein" button.
- **Dashboard**:
  - First, a row "Abhi kahan kya atka hai": counts of Pickup pending · Service pending · Dispatch pending · Out for delivery · Checklist done. Each count links to its queue.
  - Then KPIs with "vs pichla": Cylinders picked, Refilled / serviced, Delivered, Pending delivery, Repair needed, Powder used.
  - Charts: Picked vs delivered, by type, condition, technician workload, work performed, accessories.
  - Attention list: pickup pending, kam mile, service pending, checklist done to mark delivered, repair needed. Each row links to the right part.

## 8. Module access, Settings, Import / Export

- **Module access**: designations × ticks:
  - Ticks: **Requirement** (Sales), **Pickup tick**, **Service edit**, **Dispatch + status**, **Delivery tick**, **Export Excel**.
  - Default designations: Admin, Service manager, Sales executive, Pickup / delivery staff, Service technician, Accounts executive.
  - Person overrides support Add / Edit / Delete.
- **Settings**:
  - Register numbering and units.
  - Dropdown lists with Add / Edit / Delete: types, accessories, work, conditions, statuses, brand suggestions.
  - Alerts.
  - Rules:
    - Sales cannot edit after pickup.
    - Pickup / delivery staff can only tick.
    - Short pickup alerts Sales.
    - Refilling date needs technician + powder.
    - Every cylinder needs a final condition before dispatch.
    - Warn when dispatching a repair-needed cylinder.
    - Delivered needs a client representative.
- **Import / Export**:
  - Import format `refill-records`, one row per cylinder type. Columns: requirement date, sales person, client, address, contact, number, type, brand, capacity, unit, NOS required, condition, pickup by, pickup date, NOS picked, service fields, dispatch fields, delivery person, NOS handed over, handover condition, status.
  - Exports: Full register / Per cylinder / This FY / This month, via `/api/refilling-record/export?view=lines|cylinders&from=&to=`.

## 9. Data model (suggested for Supabase)

```
refill_records        id, sr_no (DB sequence), req_date, sales_by, client_id?, client_name, address, phone,
                      contact_person, pickup_mode ('team'|'client'), pickup_person, sales_note,
                      picked_at?, pickup_remark?,                                   -- pickup checklist
                      refilling_date?, powder_qty?, powder_unit?, technician?,      -- service
                      dispatch_date?, client_rep?, delivery_person?, vehicle?, dispatch_note?,
                      delivery_checked_at?, handover_condition?, handover_other?,  -- delivery checklist
                      delivery_status ('Pending'|'Delivered'), created_by, created_at, updated_at
refill_record_lines   id, record_id, type, brand, capacity, unit, nos_required, condition, nos_picked, nos_handed
refill_record_cyls    id, line_id, idx, accessories text[], work text[], final_condition
refill_record_ticks   id, record_id, part ('pickup'|'delivery'), item, ticked_by, ticked_at   -- extra checklist ticks
```

- RLS per part, following section 8:
  - Field staff can update only `nos_picked` / `nos_handed`, the ticks, the remark and the handover condition.
  - Sales can update the requirement only while `picked_at` is null.
- Audit log on every change. One dashboard RPC per period.
- Push notifications in the main app:
  - requirement saved → pickup person
  - pickup complete → Sales
  - dispatch saved → delivery person
  - checklist complete → service manager

## 10. Demo-only things (do NOT copy)

- The dummy data in `lib/refill-record/data.ts`: 96 seeded records, brands FireGuard / SafeLine / FlameStop / AquaShield, fixed DEMO_TODAY = 3 Dec 2026.
- The fixed demo user.
- Buttons that only show a "Demo" toast.
- Ticks that live only in the browser.

## 11. Prompt to use in the MAIN app repo

> Read `docs/REFILLING-TRACKER-BLUEPRINT.md` and `docs/REFILLING-RECORD-BLUEPRINT.md`. Add a second Service module
> **"Refilling Record"** at `/refilling-record`, built like Refilling Tracker, split into 3 parts: **Pickup** (Sales
> requirement + pickup-person phone checklist that can only tick + Sales report), **Service** (service manager edits
> everything per cylinder), **Delivery** (dispatch by service manager, delivery-person phone checklist with handover
> condition, status by service manager). Tabs: Dashboard · Pickup · Service · Delivery · All Records · Module access ·
> Settings · Import / Export. Create the tables in section 9 with RLS per role and audit. Reuse the app's components;
> do not copy the demo-only parts in section 10.
