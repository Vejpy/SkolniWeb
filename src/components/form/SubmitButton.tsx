"use client";

import type { ReactNode } from "react";
import { Button, type ButtonVariant } from "@/components/ui/Button";
import { useFormContext } from "./FormContext";

export function SubmitButton({ children, icon, variant = "primary" }: { children: ReactNode; icon?: ReactNode; variant?: ButtonVariant }) {
  const { pending } = useFormContext();
  return (
    <Button type="submit" variant={variant} icon={icon} disabled={pending} aria-busy={pending}>
      {pending ? "Ukládám…" : children}
    </Button>
  );
}
