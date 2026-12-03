import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Eye, EyeOff, Trash2 } from "lucide-react";
import { LiveRefresh } from "@/components/common/LiveRefresh";
import { ConfirmButton } from "@/components/form/ConfirmButton";
import { QuizQuestionStats } from "@/components/quiz/QuizQuestionStats";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { deleteQuiz, setQuizOpen } from "@/lib/actions/quizzes";
import { requireTeacher } from "@/lib/auth/dal";
import { listAttempts, getQuizForTeacher } from "@/lib/data/quizzes";
import { listStudents } from "@/lib/data/students";
import { formatDateTime, percent } from "@/lib/format";
import styles from "@/components/students/StudentTable.module.css";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui/PageSkeleton";

export const metadata: Metadata = { title: "Výsledky bleskovky" };

async function QuizDetailPageContent({ params }: { params: Promise<{ id: string }> }) {
  await requireTeacher();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const quiz = await getQuizForTeacher(id);
  if (!quiz) notFound();
  const [attempts, students] = await Promise.all([listAttempts(id), listStudents()]);
  const missing = students.filter((s) => !attempts.some((a) => a.studentId === s.id));

  return (
    <>
      <PageHeader
        eyebrow="bleskovka"
        title={quiz.title}
        description={`${attempts.length} z ${students.length} žáků odevzdalo.`}
        actions={
          <>
            <ConfirmButton
              action={setQuizOpen.bind(null, quiz.id, !quiz.isOpen)}
              variant={quiz.isOpen ? "secondary" : "primary"}
              size="md"
              icon={quiz.isOpen ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
              data-tour="quiz-toggle"
            >
              {quiz.isOpen ? "Zavřít pro žáky" : "Otevřít žákům"}
            </ConfirmButton>
            <ButtonLink href="/ucitel/kvizy">Zpět</ButtonLink>
            <ConfirmButton action={deleteQuiz.bind(null, quiz.id)} confirm="Smazat bleskovku i s výsledky?" variant="danger" size="md" icon={<Trash2 aria-hidden />}>
              Smazat
            </ConfirmButton>
          </>
        }
      />
      <div className="stack-lg">
        <Card title="Úspěšnost po otázkách" aside={quiz.isOpen ? <LiveRefresh seconds={8} /> : <Badge>zavřená</Badge>}>
          <QuizQuestionStats questions={quiz.questions} attempts={attempts} />
        </Card>
        <div className="grid-2">
          <Card title="Odevzdali" flush>
            {attempts.length ? (
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Žák</th>
                    <th>Body</th>
                    <th>Kdy</th>
                  </tr>
                </thead>
                <tbody>
                  {attempts.map((a) => (
                    <tr key={a.studentId}>
                      <td className={styles.name}>{a.studentName}</td>
                      <td>
                        {a.score}/{a.total} <span className="muted small">({percent(a.score, a.total)} %)</span>
                      </td>
                      <td className="muted small">{formatDateTime(a.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div style={{ padding: "1rem" }}>
                <EmptyState title="Zatím nikdo" />
              </div>
            )}
          </Card>
          <Card title={`Ještě chybí (${missing.length})`}>
            {missing.length ? <p>{missing.map((s) => s.name).join(", ")}</p> : <p className="hand" style={{ fontSize: "1.4rem" }}>Všichni odevzdali.</p>}
          </Card>
        </div>
      </div>
    </>
  );
}

/** Statický shell s kostrou; obsah závislý na session a URL streamuje za <Suspense>. */
export default function QuizDetailPage(props: Parameters<typeof QuizDetailPageContent>[0]) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <QuizDetailPageContent {...props} />
    </Suspense>
  );
}
