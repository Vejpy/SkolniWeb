"use client";

import { Check } from "lucide-react";
import { useOptimistic, useTransition } from "react";
import { toggleMyNote } from "@/lib/actions/students";
import styles from "./PracticeNoteList.module.css";

export function NoteToggle({ id, done }: { id: number; done: boolean }) {
  const [optimistic, setOptimistic] = useOptimistic(done);
  const [, startTransition] = useTransition();
  return (
    <button
      type="button"
      className={styles.check}
      aria-pressed={optimistic}
      aria-label={optimistic ? "Označit jako nehotové" : "Mám procvičeno"}
      onClick={() =>
        startTransition(async () => {
          setOptimistic(!optimistic);
          await toggleMyNote(id, !optimistic);
        })
      }
    >
      {optimistic && <Check aria-hidden />}
    </button>
  );
}
