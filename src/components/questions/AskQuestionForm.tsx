"use client";

import { Send } from "lucide-react";
import { ActionForm } from "@/components/form/ActionForm";
import { SelectField, TextArea } from "@/components/form/Field";
import { askQuestion } from "@/lib/actions/questions";

export interface AskQuestionFormProps {
  lessons: { id: number; label: string }[];
}

export function AskQuestionForm({ lessons }: AskQuestionFormProps) {
  return (
    <ActionForm action={askQuestion} submitLabel="Poslat anonymně" submitIcon={<Send aria-hidden />} data-tour="ask-form">
      <TextArea label="Na co se chceš zeptat?" name="text" rows={3} placeholder="Např. Proč se u Pythagorovy věty sčítají čtverce a ne strany?" maxLength={500} />
      <SelectField
        label="K hodině"
        name="lessonId"
        optional
        options={[{ value: "", label: "— obecný dotaz —" }, ...lessons.map((l) => ({ value: String(l.id), label: l.label }))]}
      />
    </ActionForm>
  );
}
