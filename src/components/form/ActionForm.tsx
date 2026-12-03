"use client";

import { startTransition, useActionState, useEffect, useRef, type FormEvent, type ReactNode } from "react";
import { initialActionState, type ActionState } from "@/types/action";
import styles from "./ActionForm.module.css";
import { FormContext } from "./FormContext";
import { SubmitButton } from "./SubmitButton";

export interface ActionFormProps {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  submitLabel: string;
  children: ReactNode;
  /** Po úspěchu vyčistit pole (výchozí ano). */
  resetOnSuccess?: boolean;
  /** Pole a tlačítko na jednom řádku. */
  inline?: boolean;
  submitIcon?: ReactNode;
  footer?: ReactNode;
  "data-tour"?: string;
}

/**
 * Obecný formulář nad Server Action.
 * – Funguje i bez JS (progressive enhancement přes `action`).
 * – S JS odesílá v transition, takže React formulář při chybě nevymaže.
 * – Chyby polí předává přes kontext komponentám <Field>.
 */
export function ActionForm({ action, submitLabel, children, resetOnSuccess = true, inline, submitIcon, footer, ...rest }: ActionFormProps) {
  const [state, formAction, pending] = useActionState(action, initialActionState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.ok && resetOnSuccess) formRef.current?.reset();
  }, [state, resetOnSuccess]);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => formAction(data));
  }

  return (
    <FormContext.Provider value={{ state, pending }}>
      <form ref={formRef} action={formAction} onSubmit={onSubmit} className={`${styles.form} ${inline ? styles.inline : ""}`} noValidate {...rest}>
        {children}
        <div className={styles.footer}>
          <SubmitButton icon={submitIcon}>{submitLabel}</SubmitButton>
          {footer}
          {state.message && (
            <p role="status" className={`${styles.message} ${state.ok ? styles.ok : styles.error}`}>
              {state.message}
            </p>
          )}
        </div>
      </form>
    </FormContext.Provider>
  );
}
