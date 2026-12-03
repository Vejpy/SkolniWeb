"use client";

import { KeyRound, LogIn } from "lucide-react";
import { ActionForm } from "@/components/form/ActionForm";
import { TextField } from "@/components/form/Field";
import { loginStudent, loginTeacher } from "@/lib/actions/auth";

export function StudentLoginForm() {
  return (
    <ActionForm action={loginStudent} submitLabel="Vstoupit" submitIcon={<LogIn aria-hidden />} resetOnSuccess={false} data-tour="student-login">
      <TextField
        label="Tvůj kód"
        name="code"
        placeholder="ABC-1234"
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck={false}
        hint="Kód ti dá paní učitelka / pan učitel na lístečku."
      />
    </ActionForm>
  );
}

export function TeacherLoginForm() {
  return (
    <ActionForm action={loginTeacher} submitLabel="Přihlásit se" submitIcon={<KeyRound aria-hidden />} resetOnSuccess={false} data-tour="teacher-login">
      <TextField label="E-mail" name="email" type="email" autoComplete="username" placeholder="ucitel@skola.cz" />
      <TextField label="Heslo" name="password" type="password" autoComplete="current-password" />
    </ActionForm>
  );
}
