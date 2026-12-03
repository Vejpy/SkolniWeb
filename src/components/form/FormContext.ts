"use client";

import { createContext, useContext } from "react";
import type { ActionState } from "@/types/action";

export interface FormContextValue {
  state: ActionState;
  pending: boolean;
}

export const FormContext = createContext<FormContextValue>({ state: { ok: false }, pending: false });

export const useFormContext = () => useContext(FormContext);
