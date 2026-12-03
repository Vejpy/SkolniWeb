import type { Metadata } from "next";
import { QuizBuilder } from "@/components/quiz/QuizBuilder";
import { QuizList } from "@/components/quiz/QuizList";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { requireTeacher } from "@/lib/auth/dal";
import { listLessonOptions } from "@/lib/data/lessons";
import { listQuizSummaries } from "@/lib/data/quizzes";
import { formatShortDate } from "@/lib/format";
import { lessonLabel } from "@/lib/site";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui/PageSkeleton";

export const metadata: Metadata = { title: "Bleskovky" };

async function QuizzesPageContent() {
  await requireTeacher();
  const [quizzes, lessons] = await Promise.all([listQuizSummaries(), listLessonOptions()]);
  return (
    <>
      <PageHeader
        eyebrow="krátké pop kvízy"
        title="Bleskovky"
        description="Tři až pět otázek na konec hodiny. Žáci vidí výsledek hned, vy vidíte, která otázka třídě nesedla."
      />
      <div className="stack-lg">
        <Card title="Všechny bleskovky" flush>
          <QuizList quizzes={quizzes} />
        </Card>
        <Card title="Nová bleskovka" id="nova">
          <QuizBuilder lessons={lessons.map((l) => ({ id: l.id, label: lessonLabel(l, formatShortDate) }))} />
        </Card>
      </div>
    </>
  );
}

/** Statický shell s kostrou; obsah závislý na session streamuje za <Suspense>. */
export default function QuizzesPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <QuizzesPageContent />
    </Suspense>
  );
}
