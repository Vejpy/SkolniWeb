/** Jednotný návratový tvar Server Actions pro formuláře (useActionState). */
export interface ActionState {
  ok: boolean;
  message?: string;
  /** Chyby u jednotlivých polí formuláře. */
  fieldErrors?: Record<string, string[] | undefined>;
}

export const initialActionState: ActionState = { ok: false };
