import type { Metadata } from "next";
import Link from "next/link";
import { Camera, Clock, FireExtinguisher, MapPin } from "lucide-react";
import { PageHeader, Section } from "@/components/page";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { requireUser } from "@/lib/session";
import { BILLS } from "@/lib/refilling/data";
import { istDate } from "@/lib/format";

export const metadata: Metadata = { title: "Today" };

const TASKS = [
  { t: "Collect 6 CO2 cylinders — Example Mall", due: "11:30 am", tone: "yellow" as const },
  { t: "Deliver refilled ABC 6 kg — Sample City Hospital", due: "2:00 pm", tone: "blue" as const },
  { t: "Upload delivery photos for INV/26-27/0121", due: "Today", tone: "red" as const },
];

export default async function TodayPage() {
  const user = await requireUser();
  const drafts = BILLS.filter((b) => b.status === "draft").length;
  return (
    <>
      <PageHeader title={`Namaste, ${user.name.split(" ")[0]}`} description={istDate(new Date())} />
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardContent className="flex flex-col gap-3">
            <p className="flex items-center gap-2 font-bold"><Clock className="size-4 text-brand-text" /> Attendance</p>
            <p className="text-sm text-muted-foreground">Aaj abhi check-in nahi hua.</p>
            <Button className="w-full"><Camera /> Check in (selfie + GPS)</Button>
            <p className="flex items-center gap-1 text-xs text-muted-foreground"><MapPin className="size-3.5" /> Demo — location is not recorded</p>
          </CardContent>
        </Card>
        <Card className="lg:col-span-2">
          <CardContent>
            <Section title="My tasks today" className="mb-0">
              <ul className="divide-y">
                {TASKS.map((t) => (
                  <li key={t.t} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                    <span>{t.t}</span>
                    <Badge tone={t.tone}>{t.due}</Badge>
                  </li>
                ))}
              </ul>
            </Section>
          </CardContent>
        </Card>
      </div>
      <Link href="/refilling" className="mt-4 flex items-center gap-3 rounded-xl border bg-card p-4 shadow-card hover:border-brand/40">
        <span className="flex size-11 items-center justify-center rounded-lg bg-brand-soft text-brand-text"><FireExtinguisher className="size-5" /></span>
        <span className="flex-1">
          <span className="block font-bold">Refilling tracker</span>
          <span className="block text-sm text-muted-foreground">{drafts} draft bills waiting · open dashboard</span>
        </span>
        <span className="text-sm font-semibold text-brand-text">Open →</span>
      </Link>
    </>
  );
}
