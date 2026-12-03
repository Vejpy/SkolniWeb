import Link from "next/link";
import { ArrowRight, Zap } from "lucide-react";
import { EventList } from "@/components/events/EventList";
import { FeedbackVote } from "@/components/feedback/FeedbackVote";
import { ReminderList } from "@/components/reminders/ReminderList";
import { PracticeNoteList } from "@/components/students/PracticeNoteList";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { requireStudent } from "@/lib/auth/dal";
import { listUpcomingEvents } from "@/lib/data/events";
import { listLessonsForStudent } from "@/lib/data/lessons";
import { listQuizzesForStudent } from "@/lib/data/quizzes";
import { listUpcomingReminders } from "@/lib/data/reminders";
import { listNotesForStudent } from "@/lib/data/students";
import { formatLongDate, todayISO } from "@/lib/format";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui/PageSkeleton";

async function StudentDashboardContent() {
  const session = await requireStudent();
  const today = todayISO();
  const [notes, events, reminders, quizzes, lessons] = await Promise.all([
    listNotesForStudent(session.studentId),
    listUpcomingEvents(today, 5),
    listUpcomingReminders(today, 4),
    listQuizzesForStudent(session.studentId),
    listLessonsForStudent(session.studentId, 5),
  ]);
  const openQuiz = quizzes.find((q) => q.isOpen && !q.attempt);
  const lastLesson = lessons.find((l) => l.date <= today);
  const firstName = session.name.split(" ")[0];

  return (
    <>
      <PageHeader eyebrow={formatLongDate(today)} title={`Ahoj, ${firstName}!`} description="Co tě čeká a co je potřeba." />
      <div className="stack-lg">
        {openQuiz && (
          <Card tone="tint" title="Je otevřená bleskovka" icon={<Zap aria-hidden />} data-tour="student-open-quiz">
            <div className="row" style={{ justifyContent: "space-between" }}>
              <p>
                <strong>{openQuiz.title}</strong> <span className="muted small">· {openQuiz.questionCount} otázek, zabere pár minut</span>
              </p>
              <ButtonLink href={`/zak/kvizy/${openQuiz.id}`} variant="primary" icon={<ArrowRight aria-hidden />}>
                Spustit
              </ButtonLink>
            </div>
          </Card>
        )}

        <div className="grid-2">
          <Card title="Procvič si" aside={<span className="muted">od učitele jen pro tebe</span>}>
            <PracticeNoteList notes={notes} mode="student" />
          </Card>
          {lastLesson && (
            <Card title="Jak ti šla poslední hodina?" aside={<Link href="/zak/hodiny">všechny hodiny</Link>}>
              <div className="stack">
                <p>
                  <strong>{lastLesson.topic}</strong> <span className="muted small">· {lastLesson.subject}</span>
                </p>
                <FeedbackVote lessonId={lastLesson.id} current={lastLesson.myVote} />
              </div>
            </Card>
          )}
        </div>

        <div className="grid-2">
          <Card title="Testy a úkoly" flush aside={<Link href="/zak/terminy">kalendář</Link>}>
            <EventList events={events} />
          </Card>
          <Card title="S sebou">
            <ReminderList reminders={reminders} today={today} />
          </Card>
        </div>
      </div>
    </>
  );
}

/** Statický shell s kostrou; obsah závislý na session streamuje za <Suspense>. */
export default function StudentDashboard() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <StudentDashboardContent />
    </Suspense>
  );
}
