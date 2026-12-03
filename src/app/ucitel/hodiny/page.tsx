import type { Metadata } from "next";
import { LessonForm } from "@/components/lessons/LessonForm";
import { LessonList } from "@/components/lessons/LessonList";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { requireTeacher } from "@/lib/auth/dal";
import { listLessonsWithFeedback } from "@/lib/data/lessons";
import { todayISO } from "@/lib/format";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui/PageSkeleton";

export const metadata: Metadata = { title: "Hodiny" };

async function LessonsPageContent() {
  await requireTeacher();
  const lessons = await listLessonsWithFeedback();
  return (
    <>
      <PageHeader
        eyebrow="hodiny a zpětná vazba"
        title="Hodiny"
        description="Ke každé zapsané hodině můžou žáci anonymně kliknout, jestli látce rozumí. Vy vidíte jen součty."
      />
      <div className="stack-lg">
        <Card title="Zapsat hodinu">
          <LessonForm defaultDate={todayISO()} />
        </Card>
        <Card title="Proběhlé a naplánované" flush>
          <LessonList lessons={lessons} />
        </Card>
      </div>
    </>
  );
}

/** Statický shell s kostrou; obsah závislý na session streamuje za <Suspense>. */
export default function LessonsPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <LessonsPageContent />
    </Suspense>
  );
}
