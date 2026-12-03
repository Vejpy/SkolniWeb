import { percent } from "@/lib/format";
import type { QuizAttemptRow, QuizQuestion } from "@/types/quiz";
import styles from "./QuizQuestionStats.module.css";

/** Úspěšnost třídy po otázkách – ukáže, co je potřeba zopakovat. */
export function QuizQuestionStats({ questions, attempts }: { questions: QuizQuestion[]; attempts: QuizAttemptRow[] }) {
  return (
    <div className={styles.list} data-tour="quiz-stats">
      {questions.map((q, i) => {
        const right = attempts.filter((a) => a.answers[i] === q.correct).length;
        const p = percent(right, attempts.length);
        return (
          <div key={i} className={`${styles.row} ${attempts.length > 0 && p < 50 ? styles.weak : ""}`}>
            <span className={styles.prompt}>
              {i + 1}. {q.prompt}
            </span>
            <div className={styles.bar} aria-hidden>
              <span style={{ width: `${attempts.length ? p : 0}%` }} />
            </div>
            <span className={styles.meta}>
              {attempts.length ? `${right} z ${attempts.length} správně (${p} %)` : "zatím bez odpovědí"} · správně: {q.options[q.correct]}
            </span>
          </div>
        );
      })}
    </div>
  );
}
