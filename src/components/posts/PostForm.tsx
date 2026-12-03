"use client";

import { NotebookPen } from "lucide-react";
import { ActionForm } from "@/components/form/ActionForm";
import { TextArea, TextField } from "@/components/form/Field";
import { createPost } from "@/lib/actions/posts";

export function PostForm() {
  return (
    <ActionForm action={createPost} submitLabel="Zveřejnit v deníku" submitIcon={<NotebookPen aria-hidden />} data-tour="post-form">
      <TextField label="Nadpis" name="title" placeholder="Exkurze do planetária" />
      <TextArea label="Text" name="body" rows={6} hint="Prázdný řádek = nový odstavec. Píšeme pro rodiče i žáky – bez celých jmen." />
      <TextField label="Video (vlog)" name="videoUrl" type="url" optional placeholder="https://youtu.be/… nebo odkaz na video na Google Disku" />
    </ActionForm>
  );
}
