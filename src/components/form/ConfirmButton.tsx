"use client";

import { useTransition, type ReactNode } from "react";
import { Button, type ButtonSize, type ButtonVariant } from "@/components/ui/Button";

export interface ConfirmButtonProps {
  /** Server Action bez argumentů (typicky `deleteX.bind(null, id)`). */
  action: () => Promise<void>;
  children: ReactNode;
  confirm?: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: ReactNode;
  title?: string;
  "data-tour"?: string;
}

/** Tlačítko, které zavolá Server Action – volitelně po potvrzení. */
export function ConfirmButton({ action, children, confirm, variant = "ghost", size = "sm", icon, title, ...rest }: ConfirmButtonProps) {
  const [pending, startTransition] = useTransition();
  return (
    <Button
      variant={variant}
      size={size}
      icon={icon}
      title={title}
      disabled={pending}
      aria-busy={pending}
      onClick={() => {
        if (confirm && !window.confirm(confirm)) return;
        startTransition(() => action());
      }}
      {...rest}
    >
      {children}
    </Button>
  );
}
