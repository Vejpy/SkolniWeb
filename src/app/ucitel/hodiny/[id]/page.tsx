import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Trash2 } from "lucide-react";
import { FeedbackMeter } from "@/components/feedback/FeedbackMeter";
import { ConfirmButton } from "@/components/form/ConfirmButton";
import { MaterialCard } from "@/components/materials/MaterialCard";
import { MaterialForm } from "@/components/materials/MaterialForm";
import { QuestionItem } from "@/components/questions/QuestionItem";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { deleteLesson } from "@/lib/actions/lessons";
import { requireTeacher } from "@/lib/auth/dal";
import { getLesson, listLessonOptions } from "@/lib/data/lessons";
import { listMaterialsForLesson } from "@/lib/data/materials";
import { listQuestionsForLesson } from "@/lib/data/questions";
import { formatLongDate, formatShortDate } from "@/lib/format";
import { lessonLabel } from "@/lib/site";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui/PageSkeleton";

type Props = { params: Promise<{ id: string }> };

async function load(params: Props["params"]) {
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const lesson = await getLesson(id);
  if (!lesson) notFound();
  return lesson;
}

export const metadata: Metadata = { title: "Hodina" };

async function LessonDetailPageContent({ params }: Props) {
  await requireTeacher();
  const lesson = await load(params);
  const [materials, questions, lessonOptions] = await Promise.all([listMaterialsForLesson(lesson.id), listQuestionsForLesson(lesson.id), listLessonOptions()]);

  return (
    <>
      <PageHeader
        eyebrow={`${lesson.subject} · ${formatLongDate(lesson.date)}`}
        title={lesson.topic}
        description={lesson.summary || undefined}
        actions={
          <>
            <ButtonLink href="/ucitel/hodiny">Zpět na hodiny</ButtonLink>
            <ConfirmButton action={deleteLesson.bind(null, lesson.id)} confirm="Smazat hodinu i s hlasy žáků?" variant="danger" size="md" icon={<Trash2 aria-hidden />}>
              Smazat
            </ConfirmButton>
          </>
        }
      />
      <div className="stack-lg">
        <Card title="Pochopili to?" data-tour="lesson-feedback">
          <FeedbackMeter summary={lesson.feedback} size="large" showVerdict />
        </Card>

        <div className="grid-2">
          <Card title="Dotazy k této hodině" flush>
            {questions.length ? questions.map((q) => <QuestionItem key={q.id} question={q} mode="teacher" />) : <div style={{ padding: "1rem" }}><EmptyState title="Žádné dotazy" /></div>}
          </Card>
          <Card title="Přidat materiál k hodině">
            <MaterialForm lessons={lessonOptions.map((l) => ({ id: l.id, label: lessonLabel(l, formatShortDate) }))} defaultLessonId={lesson.id} />
          </Card>
        </div>

        <section className="stack">
          <h2>Materiály z hodiny</h2>
          {materials.length ? (
            <div className="grid-3">
              {materials.map((m) => (
                <MaterialCard key={m.id} material={m} editable />
              ))}
            </div>
          ) : (
            <EmptyState title="Zatím nic nepřiloženo" />
          )}
        </section>
      </div>
    </>
  );
}

/** Statický shell s kostrou; obsah závislý na session a URL streamuje za <Suspense>. */
export default function LessonDetailPage(props: Parameters<typeof LessonDetailPageContent>[0]) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <LessonDetailPageContent {...props} />
    </Suspense>
  );
}
