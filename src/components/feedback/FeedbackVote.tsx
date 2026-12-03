"use client";

import { Frown, Lock, Meh, Smile } from "lucide-react";
import { useOptimistic, useTransition } from "react";
import { voteFeedback } from "@/lib/actions/feedback";
import type { FeedbackLevel } from "@/types/feedback";
import styles from "./FeedbackVote.module.css";

const OPTIONS: { level: FeedbackLevel; label: string; Icon: typeof Smile }[] = [
  { level: 2, label: "Rozumím", Icon: Smile },
  { level: 1, label: "Napůl", Icon: Meh },
  { level: 0, label: "Nerozumím", Icon: Frown },
];

/** Anonymní hlas „pochopil/a jsem látku". Optimistické UI – reaguje hned. */
export function FeedbackVote({ lessonId, current }: { lessonId: number; current: FeedbackLevel | null }) {
  const [optimistic, setOptimistic] = useOptimistic(current);
  const [, startTransition] = useTransition();

  return (
    <div>
      <div className={styles.group} role="group" data-tour="feedback-vote" aria-label="Jak jsi pochopil/a látku?">
        {OPTIONS.map(({ level, label, Icon }) => (
          <button
            key={level}
            type="button"
            className={`${styles.opt} ${styles[`l${level}`]}`}
            aria-pressed={optimistic === level}
            onClick={() =>
              startTransition(async () => {
                setOptimistic(level);
                await voteFeedback(lessonId, level);
              })
            }
          >
            <Icon aria-hidden /> {label}
          </button>
        ))}
      </div>
      <p className={styles.note}>
        <Lock aria-hidden /> Anonymní – učitel vidí jen součty za celou třídu.
      </p>
    </div>
  );
}
