"use client";

import { Backpack } from "lucide-react";
import { ActionForm } from "@/components/form/ActionForm";
import { TextArea, TextField } from "@/components/form/Field";
import { createReminder } from "@/lib/actions/reminders";

export function ReminderForm({ defaultDate }: { defaultDate: string }) {
  return (
    <ActionForm action={createReminder} submitLabel="Připnout na nástěnku" submitIcon={<Backpack aria-hidden />} data-tour="reminder-form">
      <TextArea label="Co má dítě mít s sebou / zařídit" name="text" rows={2} placeholder="Pravítko, kružítko a ořezanou tužku – budeme rýsovat." />
      <TextField label="Na kdy" name="dueDate" type="date" defaultValue={defaultDate} />
    </ActionForm>
  );
}
