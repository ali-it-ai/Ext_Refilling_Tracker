import type { Metadata } from "next";
import { OverridesEditor } from "@/components/overrides-editor";
import { ReadOnlyNote } from "@/components/page";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/input";
import { ACCESS } from "@/lib/refill-record/data";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Module access · Refilling Record" };

const LEVELS = [
  { v: "none", l: "None — menu nahi dikhega" },
  { v: "sales", l: "Sales — requirement add / edit" },
  { v: "field", l: "Pickup / delivery — sirf tick" },
  { v: "manager", l: "Service manager — service, dispatch, status" },
];

const COLS = [
  ["requirement", "Requirement", "1 · Pickup — Sales"],
  ["pickupTick", "Pickup tick", "1 · Pickup — phone"],
  ["service", "Service edit", "2 · Service"],
  ["dispatch", "Dispatch + status", "3 · Delivery — manager"],
  ["deliveryTick", "Delivery tick", "3 · Delivery — phone"],
  ["export", "Export Excel", ""],
] as const;

export default async function RecordAccessPage() {
  const user = await requireUser();
  const canEdit = user.refillRole === "manager";
  return (
    <div className="flex flex-col gap-4">
      <Card>
        <CardHeader>
          <CardTitle>Designation-wise access</CardTitle>
          <CardDescription>
            Teen hisson ke hisaab se: Sales requirement banata hai, pickup / delivery staff sirf tick karte hain, service manager service, dispatch aur delivery status sambhalta hai.
            Person-level override neeche.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Designation</th>
                  <th className="num">People</th>
                  {COLS.map(([k, label, part]) => (
                    <th key={k} className="text-center">
                      {label}
                      {part && <div className="text-[0.65rem] font-normal normal-case text-muted-foreground">{part}</div>}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ACCESS.map((a) => (
                  <tr key={a.designation}>
                    <td className="font-semibold">{a.designation}</td>
                    <td className="num">{a.people}</td>
                    {COLS.map(([k, label]) => (
                      <td key={k} className="text-center">
                        <Checkbox defaultChecked={a[k]} disabled={!canEdit} aria-label={`${a.designation} — ${label}`} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Button disabled>Save access</Button>
            <ReadOnlyNote>{canEdit ? "Demo — save agle step me judega. Har change audit log me jayega." : "Sirf Manager access badal sakte hain."}</ReadOnlyNote>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Person overrides</CardTitle>
          <CardDescription>Exception — kisi ek vyakti ko designation se alag access.</CardDescription>
        </CardHeader>
        <CardContent>
          <OverridesEditor levels={LEVELS} disabled={!canEdit} initial={[{ person: "Ravi Kumar", level: "entry", reason: "Senior technician — entry bhi karega" }]} />
        </CardContent>
      </Card>
    </div>
  );
}
