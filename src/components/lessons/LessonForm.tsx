"use client";

import { Plus } from "lucide-react";
import { ActionForm } from "@/components/form/ActionForm";
import { FieldRow, TextArea, TextField } from "@/components/form/Field";
import { createLesson } from "@/lib/actions/lessons";
import { SUBJECTS } from "@/lib/subjects";

export function LessonForm({ defaultDate }: { defaultDate: string }) {
  return (
    <ActionForm action={createLesson} submitLabel="Zapsat hodinu" submitIcon={<Plus aria-hidden />} data-tour="lesson-form">
      <FieldRow>
        <TextField label="Datum" name="date" type="date" defaultValue={defaultDate} />
        <TextField label="Předmět" name="subject" list="lesson-subjects" placeholder="Matematika" />
      </FieldRow>
      <datalist id="lesson-subjects">{SUBJECTS.map((s) => <option key={s} value={s} />)}</datalist>
      <TextField label="Téma" name="topic" placeholder="Pythagorova věta" />
      <TextArea label="Co jsme dělali" name="summary" optional rows={2} placeholder="Odvození na čtverečkovaném papíře, příklady 1–6." />
    </ActionForm>
  );
}
