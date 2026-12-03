import type { Metadata } from "next";
import Link from "next/link";
import { FeedbackVote } from "@/components/feedback/FeedbackVote";
import { AskQuestionForm } from "@/components/questions/AskQuestionForm";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { requireStudent } from "@/lib/auth/dal";
import { listLessonsForStudent } from "@/lib/data/lessons";
import { listAnsweredForStudents } from "@/lib/data/questions";
import { formatLongDate, formatShortDate, plural, todayISO } from "@/lib/format";
import { lessonLabel } from "@/lib/site";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui/PageSkeleton";

export const metadata: Metadata = { title: "Hodiny a dotazy" };

async function StudentLessonsPageContent() {
  const session = await requireStudent();
  const today = todayISO();
  const [lessons, answered] = await Promise.all([listLessonsForStudent(session.studentId), listAnsweredForStudents()]);
  const past = lessons.filter((l) => l.date <= today);

  return (
    <>
      <PageHeader
        eyebrow="anonymně"
        title="Hodiny a dotazy"
        description="Klikni, jak moc jsi látce rozuměl/a, a pošli dotaz. Nikdo neuvidí, že je od tebe – projdeme ho na začátku hodiny."
      />
      <div className="stack-lg">
        <div className="grid-2">
          <Card title="Zeptej se">
            <AskQuestionForm lessons={past.map((l) => ({ id: l.id, label: lessonLabel(l, formatShortDate) }))} />
          </Card>
          <Card title="Odpovědi z hodin">
            {answered.length ? (
              <ul className="stack" style={{ listStyle: "none", margin: 0, padding: 0 }}>
                {answered.map((q) => (
                  <li key={q.id}>
                    <p>{q.text}</p>
                    {q.answer ? <p className="hand" style={{ fontSize: "1.25rem", color: "var(--green-800)" }}>→ {q.answer}</p> : <p className="muted small">probráno v hodině</p>}
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState title="Zatím nic" />
            )}
          </Card>
        </div>

        <section className="stack">
          <h2>Pochopil/a jsi to?</h2>
          {past.length ? (
            past.map((l) => (
              <Card key={l.id} title={l.topic} aside={`${l.subject} · ${formatLongDate(l.date)}`}>
                <div className="stack">
                  {l.summary && <p className="muted">{l.summary}</p>}
                  <FeedbackVote lessonId={l.id} current={l.myVote} />
                  {l.materialCount > 0 && (
                    <Link href="/zak/materialy" className="small">
                      {l.materialCount} {plural(l.materialCount, ["materiál", "materiály", "materiálů"])} k hodině →
                    </Link>
                  )}
                </div>
              </Card>
            ))
          ) : (
            <EmptyState title="Ještě neproběhla žádná hodina" />
          )}
        </section>
      </div>
    </>
  );
}

/** Statický shell s kostrou; obsah závislý na session streamuje za <Suspense>. */
export default function StudentLessonsPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <StudentLessonsPageContent />
    </Suspense>
  );
}
