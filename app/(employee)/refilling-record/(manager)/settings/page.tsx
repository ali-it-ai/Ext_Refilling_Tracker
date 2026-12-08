import type { Metadata } from "next";
import { EditableList } from "@/components/crud";
import { ReadOnlyNote } from "@/components/page";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox, Field, Input, Select } from "@/components/ui/input";
import {
  ACCESSORIES,
  BRANDS,
  CAP_UNITS,
  DELIVERY_STATUSES,
  EXT_TYPES,
  FINAL_CONDITIONS,
  HANDOVER_CONDITIONS,
  NEXT_SR,
  POWDER_UNITS,
  RECEIVED_CONDITIONS,
  WORKS,
} from "@/lib/refill-record/data";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Settings · Refilling Record" };

const LISTS: [string, readonly string[], string][] = [
  ["Type of cylinder", EXT_TYPES, "Register ke Type dropdown me"],
  ["Accessories used", ACCESSORIES, "Har cylinder par multi-select"],
  ["Work performed", WORKS, "Har cylinder par multi-select"],
  ["Condition (received)", RECEIVED_CONDITIONS, "Client se lete waqt"],
  ["Final condition", FINAL_CONDITIONS, "Service ke baad"],
  ["Condition during handover", HANDOVER_CONDITIONS, "“Other” par text box khulta hai"],
  ["Delivery status", DELIVERY_STATUSES, ""],
  ["Brand (suggestions)", BRANDS, "Brand khud bhi likh sakte hain"],
];

export default async function RecordSettingsPage() {
  const user = await requireUser();
  const off = user.recordRole !== "admin" && user.recordRole !== "manager";
  return (
    <form className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Register numbering</CardTitle>
          <CardDescription>Har entry ko apne aap Sr. No. milta hai.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <Field label="Next Sr. No."><Input type="number" defaultValue={NEXT_SR} disabled={off} /></Field>
          <Field label="Reset every FY?">
            <Select defaultValue="no" disabled={off}>
              <option value="no">No — chalta rahe</option>
              <option value="yes">Yes — 1 April se 1</option>
            </Select>
          </Field>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Units</CardTitle>
          <CardDescription>Capacity aur powder ke units.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <Field label="Capacity units"><Input defaultValue={CAP_UNITS.join(", ")} disabled={off} /></Field>
          <Field label="Powder units"><Input defaultValue={POWDER_UNITS.join(", ")} disabled={off} /></Field>
          <Field label="Number unit"><Input defaultValue="NOS" disabled={off} /></Field>
        </CardContent>
      </Card>
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Dropdown lists</CardTitle>
          <CardDescription>Har list me option Add, Edit (Update) ya Delete kar sakte hain. Purane records nahi badlenge. Naam (Brought by, Technician) form me khud likhe jaate hain.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-2">
          {LISTS.map(([label, values]) => (
            <EditableList key={label} label={label} items={values} disabled={off} />
          ))}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Alerts</CardTitle>
          <CardDescription>Dashboard ki Attention list inhi se banti hai.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <Field label="Delivery pending alert after (days)"><Input type="number" defaultValue={7} disabled={off} /></Field>
          <Field label="Refilling target (days after receipt)"><Input type="number" defaultValue={2} disabled={off} /></Field>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Rules</CardTitle>
          <CardDescription>Entry save karte waqt check honge.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 text-sm">
          {[
            ["Register sirf service manager / admin edit kar sakta hai", true],
            ["Pickup / delivery person sirf checklist tick kar sakta hai — koi add / edit / delete nahi", true],
            ["Pickup aur delivery submit par photo zaroori (bina photo submit nahi hoga)", true],
            ["Kam mile (short pickup) par service manager ko alert", true],
            ["Refilling Date bharne par Technician aur Powder used zaroori", true],
            ["Dispatch se pehle har cylinder ki Final condition zaroori", true],
            ["“Repair needed” cylinder dispatch karne par warning dikhao", true],
            ["Delivered mark karne par Client Representative zaroori", true],
          ].map(([l, v]) => (
            <label key={String(l)} className="flex items-center gap-2">
              <Checkbox defaultChecked={Boolean(v)} disabled={off} /> {l}
            </label>
          ))}
        </CardContent>
      </Card>
      <div className="flex flex-wrap items-center gap-3 lg:col-span-2">
        <Button type="button" disabled>Save settings</Button>
        <ReadOnlyNote>{off ? "Sirf Manager settings badal sakte hain." : "Demo — save agle step me judega. Change ke saath reason likhna hoga."}</ReadOnlyNote>
      </div>
    </form>
  );
}
