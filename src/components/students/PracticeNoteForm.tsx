"use client";

import { Send } from "lucide-react";
import { ActionForm } from "@/components/form/ActionForm";
import { TextArea, TextField } from "@/components/form/Field";
import type { ActionState } from "@/types/action";

/** „Procvič si tohle" – akce je už navázaná na konkrétního žáka (bind na serveru). */
export function PracticeNoteForm({ action }: { action: (prev: ActionState, fd: FormData) => Promise<ActionState> }) {
  return (
    <ActionForm action={action} submitLabel="Poslat vzkaz" submitIcon={<Send aria-hidden />} data-tour="practice-form">
      <TextArea label="Co si má procvičit" name="text" rows={3} placeholder="Zkus si ještě jednou příklady 4–7 z pracovního listu, hlavně krácení zlomků." />
      <TextField label="Odkaz na cvičení" name="link" type="url" optional placeholder="https://docs.google.com/… nebo umimeto.org/…" />
    </ActionForm>
  );
}
