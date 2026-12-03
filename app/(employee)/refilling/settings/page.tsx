import type { Metadata } from "next";
import { ReadOnlyNote } from "@/components/page";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox, Field, Input, Select } from "@/components/ui/input";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Settings · Refilling" };

export default async function SettingsPage() {
  const user = await requireUser();
  const off = user.refillRole !== "manager";
  return (
    <form className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Bill numbering</CardTitle>
          <CardDescription>Naya FY shuru hone par number 0001 se.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <Field label="Challan prefix"><Input defaultValue="CH" disabled={off} /></Field>
          <Field label="Invoice prefix"><Input defaultValue="INV" disabled={off} /></Field>
          <Field label="Next challan no."><Input type="number" defaultValue={129} disabled={off} /></Field>
          <Field label="Next invoice no."><Input type="number" defaultValue={129} disabled={off} /></Field>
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
            ["Inward photo zaroori", true],
            ["Delivery photo zaroori", true],
            ["Gallery se upload allow (sirf manager)", false],
            ["Photo par time + GPS stamp", true],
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
