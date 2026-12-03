"use client";

import { CalendarPlus } from "lucide-react";
import { ActionForm } from "@/components/form/ActionForm";
import { FieldRow, SelectField, TextArea, TextField } from "@/components/form/Field";
import { createEvent } from "@/lib/actions/events";
import { SUBJECTS } from "@/lib/subjects";

export function EventForm({ defaultDate }: { defaultDate: string }) {
  return (
    <ActionForm action={createEvent} submitLabel="Přidat do rozvrhu" submitIcon={<CalendarPlus aria-hidden />} data-tour="event-form">
      <FieldRow>
        <SelectField
          label="Co to je"
          name="kind"
          options={[
            { value: "test", label: "Test / písemka" },
            { value: "ukol", label: "Domácí úkol" },
            { value: "akce", label: "Akce třídy" },
          ]}
        />
        <TextField label="Kdy" name="date" type="date" defaultValue={defaultDate} />
      </FieldRow>
      <TextField label="Název" name="title" placeholder="Např. Písemka – lineární rovnice" />
      <TextField label="Předmět" name="subject" list="subjects" optional placeholder="Matematika" />
      <datalist id="subjects">{SUBJECTS.map((s) => <option key={s} value={s} />)}</datalist>
      <TextArea label="Poznámka" name="description" optional rows={2} placeholder="Co se bude psát, z čeho se učit…" />
    </ActionForm>
  );
}
