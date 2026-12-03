import { Check, RotateCcw, Trash2 } from "lucide-react";
import { ConfirmButton } from "@/components/form/ConfirmButton";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { answerQuestion, deleteQuestion, reopenQuestion } from "@/lib/actions/questions";
import { formatDateTime } from "@/lib/format";
import type { Question } from "@/types/question";
import styles from "./QuestionItem.module.css";

/** Dotaz v učitelském seznamu – s rychlou odpovědí. Serverová komponenta, formulář funguje bez JS. */
export function QuestionItem({ question, mode }: { question: Question; mode: "teacher" | "student" }) {
  return (
    <article className={styles.item}>
      <p className={styles.text}>{question.text}</p>
      <div className={styles.meta}>
        {question.lessonTopic ? <Badge tone="green">{question.lessonTopic}</Badge> : <Badge>obecný</Badge>}
        <span>{formatDateTime(question.createdAt)}</span>
      </div>
      {question.answer && <p className={styles.answer}>{question.answer}</p>}

      {mode === "teacher" && question.status === "open" && (
        <form action={answerQuestion.bind(null, question.id)} className={styles.form}>
          <input name="answer" className={styles.input} placeholder="Krátká odpověď pro třídu (nepovinné)" aria-label="Odpověď" maxLength={1000} />
          <Button type="submit" variant="primary" size="sm" icon={<Check aria-hidden />}>
            Probráno
          </Button>
        </form>
      )}
      {mode === "teacher" && (
        <div className={styles.actions}>
          {question.status === "answered" && (
            <ConfirmButton action={reopenQuestion.bind(null, question.id)} icon={<RotateCcw aria-hidden />}>
              Vrátit mezi otevřené
            </ConfirmButton>
          )}
          <ConfirmButton action={deleteQuestion.bind(null, question.id)} confirm="Smazat dotaz?" variant="ghost" icon={<Trash2 aria-hidden />}>
            Smazat
          </ConfirmButton>
        </div>
      )}
    </article>
  );
}
