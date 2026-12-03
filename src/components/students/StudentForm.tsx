"use client";

import { UserPlus } from "lucide-react";
import { ActionForm } from "@/components/form/ActionForm";
import { TextField } from "@/components/form/Field";
import { createStudent } from "@/lib/actions/students";

export function StudentForm() {
  return (
    <ActionForm action={createStudent} submitLabel="Přidat žáka" submitIcon={<UserPlus aria-hidden />} data-tour="student-form">
      <TextField label="Jméno a příjmení" name="name" placeholder="Např. Eliška K." hint="Stačí křestní jméno a iniciála – žádná citlivá data." autoComplete="off" />
    </ActionForm>
  );
}
