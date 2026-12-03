import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { plural } from "@/lib/format";
import type { QuizSummary } from "@/types/quiz";
import styles from "./QuizList.module.css";

export function QuizList({ quizzes }: { quizzes: QuizSummary[] }) {
  if (quizzes.length === 0) return <div style={{ padding: "1rem" }}><EmptyState title="Ještě žádná bleskovka" /></div>;
  return (
    <ul className={styles.list} data-tour="quiz-list">
      {quizzes.map((q) => (
        <li key={q.id} className={styles.item}>
          <div>
            <Link href={`/ucitel/kvizy/${q.id}`} className={styles.title}>
              {q.title}
            </Link>
            <div className={styles.meta}>
              {q.isOpen ? <Badge tone="green">otevřená</Badge> : <Badge>zavřená</Badge>}
              <span>
                {q.questionCount} {plural(q.questionCount, ["otázka", "otázky", "otázek"])}
              </span>
              <span>
                · {q.attemptCount} {plural(q.attemptCount, ["odevzdání", "odevzdání", "odevzdání"])}
              </span>
              {q.lessonTopic && <span>· {q.lessonTopic}</span>}
            </div>
          </div>
          <span className={styles.avg}>{q.averagePercent === null ? "—" : `${q.averagePercent} %`}</span>
        </li>
      ))}
    </ul>
  );
}
