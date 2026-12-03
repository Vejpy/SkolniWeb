import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { requireStudent } from "@/lib/auth/dal";
import { listQuizzesForStudent } from "@/lib/data/quizzes";
import { percent, plural } from "@/lib/format";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui/PageSkeleton";

export const metadata: Metadata = { title: "Bleskovky" };

async function StudentQuizzesPageContent() {
  const session = await requireStudent();
  const quizzes = await listQuizzesForStudent(session.studentId);
  return (
    <>
      <PageHeader eyebrow="pop kvízy" title="Bleskovky" description="Krátké kvízy z hodin. Výsledek uvidíš hned po odevzdání." />
      {quizzes.length ? (
        <div className="stack">
          {quizzes.map((q) => (
            <Card key={q.id}>
              <div className="row" style={{ justifyContent: "space-between" }}>
                <div>
                  <strong>{q.title}</strong>
                  <div className="row small muted" style={{ marginTop: "0.2rem" }}>
                    {q.attempt ? <Badge tone="green">hotovo</Badge> : <Badge tone="amber">čeká na tebe</Badge>}
                    <span>
                      {q.questionCount} {plural(q.questionCount, ["otázka", "otázky", "otázek"])}
                    </span>
                  </div>
                </div>
                {q.attempt ? (
                  <ButtonLink href={`/zak/kvizy/${q.id}`} size="sm">
                    {q.attempt.score}/{q.attempt.total} ({percent(q.attempt.score, q.attempt.total)} %) – projít
                  </ButtonLink>
                ) : (
                  <ButtonLink href={`/zak/kvizy/${q.id}`} variant="primary" icon={<ArrowRight aria-hidden />}>
                    Spustit
                  </ButtonLink>
                )}
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState title="Teď žádná bleskovka neběží">Až ji učitel otevře, objeví se tady.</EmptyState>
      )}
    </>
  );
}

/** Statický shell s kostrou; obsah závislý na session streamuje za <Suspense>. */
export default function StudentQuizzesPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <StudentQuizzesPageContent />
    </Suspense>
  );
}
