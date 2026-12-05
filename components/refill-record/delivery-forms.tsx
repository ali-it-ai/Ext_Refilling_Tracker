"use client";

import { Send } from "lucide-react";
import { useToast } from "@/components/crud";
import { ChoiceChips } from "@/components/refilling/choice-chips";
import { Button } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/input";
import { DELIVERY_STATUSES, type RefillRecord } from "@/lib/refill-record/data";
import { dateInput } from "@/lib/format";

/** DELIVERY part 1 — service manager enters dispatch details; they go to the delivery person's phone. */
export function DispatchForm({ x, today }: { x: RefillRecord; today: string }) {
  const toast = useToast();
  const editing = !!x.dispatchDate;
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        toast.show("Demo — asli app me ye details delivery person ke phone par chali jayengi.");
      }}
    >
      {toast.node}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Field label="Dispatch date"><Input type="date" name="dispatch_date" defaultValue={x.dispatchDate ? dateInput(x.dispatchDate) : today} /></Field>
        <Field label="Client representative" hint="Order kisko handover karna hai"><Input name="client_rep" defaultValue={x.clientRep ?? x.contactPerson} /></Field>
        <Field label="Delivery person (our team)"><Input name="delivery_by" placeholder="Naam likhiye" defaultValue={x.deliveryBy ?? ""} /></Field>
        <Field label="Vehicle"><Input name="vehicle" placeholder="Tempo / bike / no." defaultValue={x.vehicle ?? ""} /></Field>
        <Field label="Note (delivery person ke liye)" className="sm:col-span-2"><Textarea name="dispatch_note" placeholder="Optional" defaultValue={x.dispatchNote ?? ""} /></Field>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button type="submit"><Send /> {editing ? "Update dispatch" : "Dispatch karein — delivery ko bhejo"}</Button>
      </div>
    </form>
  );
}

/** DELIVERY part 3 — service manager changes the status after the delivery checklist. */
export function StatusForm({ x }: { x: RefillRecord }) {
  const toast = useToast();
  return (
    <form
      className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"
      onSubmit={(e) => {
        e.preventDefault();
        toast.show("Demo — status abhi save nahi hota.");
      }}
    >
      {toast.node}
      <div className="flex flex-col gap-1.5">
        <span className="text-sm font-semibold">Delivery status</span>
        <ChoiceChips name="delivery_status" options={DELIVERY_STATUSES} defaultValue={x.deliveryStatus} />
      </div>
      <Button type="submit">Update status</Button>
    </form>
  );
}
