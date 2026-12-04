import type { Metadata } from "next";
import { OverridesEditor } from "@/components/overrides-editor";
import { ReadOnlyNote } from "@/components/page";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox, Select } from "@/components/ui/input";
import { ACCESS } from "@/lib/refilling/data";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Module access · Refilling" };

const LEVELS = [
  { v: "none", l: "None — menu nahi dikhega" },
  { v: "view", l: "View — sirf dekh sakte hain" },
  { v: "entry", l: "Entry — bill + photo bana sakte hain" },
  { v: "manager", l: "Manager — sab kuch + settings" },
];

export default async function AccessPage() {
  const user = await requireUser();
  const canEdit = user.refillRole === "manager";
  return (
    <div className="flex flex-col gap-4">
      <Card>
        <CardHeader>
          <CardTitle>Designation-wise access</CardTitle>
          <CardDescription>Rule designation par lagta hai; us designation ke sab log inherit karte hain. Person-level override alag se dikhega.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Designation</th>
                  <th className="num">People</th>
                  <th>Access level</th>
                  <th>See rates ₹</th>
                  <th>Approve bills</th>
                  <th>Delete photos</th>
                </tr>
              </thead>
              <tbody>
                {ACCESS.map((a) => (
                  <tr key={a.designation}>
                    <td className="font-semibold">{a.designation}</td>
                    <td className="num">{a.people}</td>
                    <td className="min-w-56">
                      <Select defaultValue={a.level} disabled={!canEdit} aria-label={`${a.designation} level`}>
                        {LEVELS.map((l) => <option key={l.v} value={l.v}>{l.l}</option>)}
                      </Select>
                    </td>
                    <td><Checkbox defaultChecked={a.seeRates} disabled={!canEdit} aria-label="See rates" /></td>
                    <td><Checkbox defaultChecked={a.approveBills} disabled={!canEdit} aria-label="Approve bills" /></td>
                    <td><Checkbox defaultChecked={a.deletePhotos} disabled={!canEdit} aria-label="Delete photos" /></td>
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
          <OverridesEditor levels={LEVELS} disabled={!canEdit} initial={[{ person: "Amit Sahu", level: "entry", reason: "Site par bill banata hai" }]} />
        </CardContent>
      </Card>
    </div>
  );
}
