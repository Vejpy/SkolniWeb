import Link from "next/link";
import { FeedbackMeter } from "@/components/feedback/FeedbackMeter";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatShortDate, plural } from "@/lib/format";
import type { LessonWithFeedback } from "@/types/lesson";
import styles from "./LessonList.module.css";

export function LessonList({ lessons }: { lessons: LessonWithFeedback[] }) {
  if (lessons.length === 0) return <EmptyState title="Zatím žádné hodiny" />;
  return (
    <ul className={styles.list} data-tour="lesson-list">
      {lessons.map((l) => (
        <li key={l.id} className={styles.item}>
          <span className={styles.date}>{formatShortDate(l.date)}</span>
          <div>
            <Link href={`/ucitel/hodiny/${l.id}`} className={styles.topic}>
              {l.topic}
            </Link>
            <div className={styles.meta}>
              <span>{l.subject}</span>
              {l.openQuestions > 0 && <Badge tone="amber">{l.openQuestions} {plural(l.openQuestions, ["dotaz", "dotazy", "dotazů"])}</Badge>}
            </div>
          </div>
          <FeedbackMeter summary={l.feedback} />
        </li>
      ))}
    </ul>
  );
}
