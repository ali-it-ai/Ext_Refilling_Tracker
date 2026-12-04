import type { Metadata } from "next";
import { EditableList } from "@/components/crud";
import { ReadOnlyNote } from "@/components/page";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox, Field, Input, Select } from "@/components/ui/input";
import { requireUser } from "@/lib/session";
import { NEXT_SNO, TECHS } from "@/lib/refilling/data";

export const metadata: Metadata = { title: "Settings · Refilling" };

export default async function SettingsPage() {
  const user = await requireUser();
  const off = user.refillRole !== "manager";
  return (
    <form className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>S. No. (slip numbering)</CardTitle>
          <CardDescription>Printed book ki tarah ek hi series — Challan / Invoice dono ke liye.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <Field label="Next S. No."><Input type="number" defaultValue={NEXT_SNO} disabled={off} /></Field>
          <Field label="Reset every FY?"><Select defaultValue="no" disabled={off}><option value="no">No — chalta rahe</option><option value="yes">Yes — 1 April se 1</option></Select></Field>
          <div className="sm:col-span-2">
            <EditableList label="Technicians list (Pickup By / Delivered By)" items={TECHS} disabled={off} placeholder="Technician ka naam" />
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Tax &amp; payment</CardTitle>
          <CardDescription>Policy values settings me — code me nahi.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <Field label="GST %"><Input type="number" defaultValue={18} disabled={off} /></Field>
          <Field label="HSN / SAC code"><Input defaultValue="998719" disabled={off} /></Field>
          <Field label="Payment due (days)"><Input type="number" defaultValue={30} disabled={off} /></Field>
          <Field label="Overdue alert after"><Select defaultValue="30" disabled={off}><option value="15">15 days</option><option value="30">30 days</option><option value="45">45 days</option></Select></Field>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Refill cycle</CardTitle>
          <CardDescription>Agla refill kab due hoga — Renewals me reminder.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <Field label="Refill validity (months)"><Input type="number" defaultValue={12} disabled={off} /></Field>
          <Field label="Remind before (days)"><Input type="number" defaultValue={15} disabled={off} /></Field>
          <Field label="Hydro test every (years)"><Input type="number" defaultValue={3} disabled={off} /></Field>
          <Field label="Delivery promise (days)"><Input type="number" defaultValue={3} disabled={off} /></Field>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Photo proof</CardTitle>
          <CardDescription>Evidence by default.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 text-sm">
          {[
            ["Pickup photo zaroori", true],
            ["Delivery photo zaroori", true],
            ["Gallery se upload allow (sirf manager)", false],
            ["Photo par time + GPS stamp", true],
            ["Pickup + delivery dono par client signature zaroori", true],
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
