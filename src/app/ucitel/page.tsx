import { ArrowRight, BookOpen, Monitor, Plus, Zap } from "lucide-react";
import Link from "next/link";
import { EventList } from "@/components/events/EventList";
import { FeedbackMeter } from "@/components/feedback/FeedbackMeter";
import { ReminderList } from "@/components/reminders/ReminderList";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { Stat } from "@/components/ui/Stat";
import { requireTeacher } from "@/lib/auth/dal";
import { listUpcomingEvents } from "@/lib/data/events";
import { getLastLesson, getLesson, getTodayOrNextLesson } from "@/lib/data/lessons";
import { countOpenQuestions } from "@/lib/data/questions";
import { classQuizAverage, countOpenQuizzes } from "@/lib/data/quizzes";
import { listUpcomingReminders } from "@/lib/data/reminders";
import { addDaysISO, formatLongDate, plural, todayISO } from "@/lib/format";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui/PageSkeleton";

function greeting() {
  const h = Number(new Intl.DateTimeFormat("cs-CZ", { hour: "numeric", hour12: false, timeZone: "Europe/Prague" }).format(new Date()));
  return h < 10 ? "Dobré ráno" : h < 18 ? "Dobrý den" : "Dobrý večer";
}

async function TeacherDashboardContent() {
  const session = await requireTeacher();
  const today = todayISO();
  const [openQuestions, openQuizzes, avg, events, reminders, next, last] = await Promise.all([
    countOpenQuestions(),
    countOpenQuizzes(),
    classQuizAverage(),
    listUpcomingEvents(today, 5),
    listUpcomingReminders(today, 3),
    getTodayOrNextLesson(today),
    getLastLesson(today),
  ]);
  const lastWithFeedback = last ? await getLesson(last.id) : null;
  const weekEnd = addDaysISO(today, 7);
  const testsThisWeek = events.filter((e) => e.kind === "test" && e.date <= weekEnd).length;

  return (
    <>
      <PageHeader
        eyebrow={formatLongDate(today)}
        title={`${greeting()}, ${session.name}`}
        description="Tohle je dnešní stav třídy. Dotazy ze schránky stojí za to projít hned na začátku hodiny."
        actions={
          <>
            <ButtonLink href="/ucitel/otazky/tabule" variant="primary" icon={<Monitor aria-hidden />} data-tour="dash-board-mode">
              Dotazy na tabuli
            </ButtonLink>
            <ButtonLink href="/ucitel/kvizy#nova" icon={<Zap aria-hidden />}>
              Nová bleskovka
            </ButtonLink>
          </>
        }
      />

      <div className="stack-lg">
        <div className="grid-3" data-tour="dash-stats">
          <Stat value={openQuestions} label={`${plural(openQuestions, ["otevřený dotaz", "otevřené dotazy", "otevřených dotazů"])}`} hint={openQuestions ? "projít na začátku" : undefined} href="/ucitel/otazky" />
          <Stat value={testsThisWeek} label={plural(testsThisWeek, ["test tento týden", "testy tento týden", "testů tento týden"])} href="/ucitel/terminy" />
          <Stat value={openQuizzes} label={plural(openQuizzes, ["otevřená bleskovka", "otevřené bleskovky", "otevřených bleskovek"])} href="/ucitel/kvizy" />
          <Stat value={avg === null ? "—" : `${avg} %`} label="průměr třídy v bleskovkách" href="/ucitel/zaci" />
        </div>

        <div className="grid-2">
          <Card title="Jak to šlo minule" icon={<BookOpen aria-hidden />} aside={last ? <Link href={`/ucitel/hodiny/${last.id}`}>detail</Link> : null} data-tour="dash-feedback">
            {lastWithFeedback ? (
              <div className="stack">
                <p>
                  <strong>{lastWithFeedback.topic}</strong> <span className="muted small">· {lastWithFeedback.subject}, {formatLongDate(lastWithFeedback.date)}</span>
                </p>
                <FeedbackMeter summary={lastWithFeedback.feedback} size="large" showVerdict />
              </div>
            ) : (
              <EmptyState title="Zatím žádná hodina">
                <Link href="/ucitel/hodiny">Zapiš první hodinu</Link>
              </EmptyState>
            )}
          </Card>

          <Card title={next?.date === today ? "Dnes učíte" : "Příští hodina"} icon={<ArrowRight aria-hidden />}>
            {next ? (
              <div className="stack">
                <p>
                  <strong>{next.topic}</strong> <span className="muted small">· {next.subject}, {formatLongDate(next.date)}</span>
                </p>
                <div className="row">
                  <ButtonLink href={`/ucitel/hodiny/${next.id}`} size="sm">
                    Otevřít hodinu
                  </ButtonLink>
                  <ButtonLink href="/ucitel/materialy" size="sm" variant="ghost" icon={<Plus aria-hidden />}>
                    Přidat materiál
                  </ButtonLink>
                </div>
              </div>
            ) : (
              <EmptyState title="Nic naplánováno">
                <Link href="/ucitel/hodiny">Naplánovat hodinu</Link>
              </EmptyState>
            )}
          </Card>
        </div>

        <div className="grid-2">
          <Card title="Nejbližší termíny" flush aside={<Link href="/ucitel/terminy">vše</Link>}>
            <EventList events={events} />
          </Card>
          <Card title="Na nástěnce pro rodiče" aside={<Link href="/ucitel/rodice">upravit</Link>}>
            <ReminderList reminders={reminders} today={today} />
          </Card>
        </div>
      </div>
    </>
  );
}

/** Statický shell s kostrou; obsah závislý na session streamuje za <Suspense>. */
export default function TeacherDashboard() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <TeacherDashboardContent />
    </Suspense>
  );
}
