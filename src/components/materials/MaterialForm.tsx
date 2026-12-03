"use client";

import { Plus } from "lucide-react";
import { ActionForm } from "@/components/form/ActionForm";
import { FieldRow, SelectField, TextField } from "@/components/form/Field";
import { createMaterial } from "@/lib/actions/materials";
import { MATERIAL_KIND_LABELS, type MaterialKind } from "@/types/material";

export function MaterialForm({ lessons, defaultLessonId }: { lessons: { id: number; label: string }[]; defaultLessonId?: number }) {
  return (
    <ActionForm action={createMaterial} submitLabel="Přidat materiál" submitIcon={<Plus aria-hidden />} data-tour="material-form">
      <TextField
        label="Odkaz"
        name="url"
        type="url"
        placeholder="https://drive.google.com/file/d/…"
        hint="Na Google Disku: Sdílet → Kdokoli s odkazem → Kopírovat odkaz. Funguje i Dokument, Prezentace, Tabulka, Formulář nebo YouTube."
      />
      <FieldRow>
        <TextField label="Název" name="title" placeholder="Pracovní list – zlomky" />
        <SelectField
          label="Typ"
          name="kind"
          options={(Object.keys(MATERIAL_KIND_LABELS) as MaterialKind[]).map((k) => ({ value: k, label: MATERIAL_KIND_LABELS[k] }))}
        />
      </FieldRow>
      <FieldRow>
        <SelectField
          label="K hodině"
          name="lessonId"
          optional
          defaultValue={defaultLessonId ? String(defaultLessonId) : ""}
          options={[{ value: "", label: "— obecný materiál —" }, ...lessons.map((l) => ({ value: String(l.id), label: l.label }))]}
        />
        <TextField label="Poznámka pro žáky" name="note" optional placeholder="Vyplnit do čtvrtka" />
      </FieldRow>
    </ActionForm>
  );
}
