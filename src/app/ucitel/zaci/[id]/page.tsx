import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RefreshCw, Trash2 } from "lucide-react";
import { CopyButton } from "@/components/common/CopyButton";
import { ConfirmButton } from "@/components/form/ConfirmButton";
import { PracticeNoteForm } from "@/components/students/PracticeNoteForm";
import { PracticeNoteList } from "@/components/students/PracticeNoteList";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { addPracticeNote, deleteStudent, regenerateCode } from "@/lib/actions/students";
import { requireTeacher } from "@/lib/auth/dal";
import { getStudent, listNotesForStudent, listStudentQuizHistory } from "@/lib/data/students";
import { formatDateTime, percent } from "@/lib/format";
import tableStyles from "@/components/students/StudentTable.module.css";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui/PageSkeleton";

export const metadata: Metadata = { title: "Detail žáka" };

async function StudentDetailPageContent({ params }: { params: Promise<{ id: string }> }) {
  await requireTeacher();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const student = await getStudent(id);
  if (!student) notFound();
  const [notes, history] = await Promise.all([listNotesForStudent(id), listStudentQuizHistory(id)]);

  return (
    <>
      <PageHeader
        eyebrow="žák"
        title={student.name}
        description={student.lastSeenAt ? `Naposledy přihlášen/a ${formatDateTime(student.lastSeenAt)}.` : "Ještě se nepřihlásil/a."}
        actions={
          <>
            <ButtonLink href="/ucitel/zaci">Zpět na třídu</ButtonLink>
            <ConfirmButton action={deleteStudent.bind(null, student.id)} confirm={`Opravdu smazat ${student.name} i s výsledky?`} variant="danger" size="md" icon={<Trash2 aria-hidden />}>
              Smazat
            </ConfirmButton>
          </>
        }
      />
      <div className="stack-lg">
        <div className="grid-2">
          <Card title="Napsat „procvič si tohle“" data-tour="practice-card">
            <PracticeNoteForm action={addPracticeNote.bind(null, student.id)} />
          </Card>
          <Card title="Přístupový kód" tone="tint">
            <div className="stack">
              <p style={{ fontFamily: "ui-monospace, Menlo, monospace", fontSize: "2rem", letterSpacing: "0.12em", fontWeight: 700 }} data-tour="access-code">
                {student.accessCode}
              </p>
              <div className="row">
                <CopyButton text={student.accessCode} label="Kopírovat kód" />
                <ConfirmButton action={regenerateCode.bind(null, student.id)} confirm="Vygenerovat nový kód? Starý přestane fungovat." icon={<RefreshCw aria-hidden />}>
                  Nový kód
                </ConfirmButton>
              </div>
              <p className="muted small">Kód napište žákovi na lísteček. Když ho ztratí, vygenerujte nový.</p>
            </div>
          </Card>
        </div>
        <div className="grid-2">
          <Card title="Vzkazy k procvičení">
            <PracticeNoteList notes={notes} mode="teacher" />
          </Card>
          <Card title="Bleskovky" flush>
            {history.length ? (
              <table className={tableStyles.table}>
                <thead>
                  <tr>
                    <th>Bleskovka</th>
                    <th>Výsledek</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((h) => (
                    <tr key={h.quizId}>
                      <td>{h.title}</td>
                      <td>
                        {h.score}/{h.total} <span className="muted small">({percent(h.score, h.total)} %)</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div style={{ padding: "1rem" }}>
                <EmptyState title="Zatím nic nevyplnil/a" />
              </div>
            )}
          </Card>
        </div>
      </div>
    </>
  );
}

/** Statický shell s kostrou; obsah závislý na session a URL streamuje za <Suspense>. */
export default function StudentDetailPage(props: Parameters<typeof StudentDetailPageContent>[0]) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <StudentDetailPageContent {...props} />
    </Suspense>
  );
}
