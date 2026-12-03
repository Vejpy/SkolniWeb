import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { QuizPlayer, QuizReview } from "@/components/quiz/QuizPlayer";
import { PageHeader } from "@/components/ui/PageHeader";
import { requireStudent } from "@/lib/auth/dal";
import { getQuizForStudent, getQuizReview } from "@/lib/data/quizzes";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui/PageSkeleton";

export const metadata: Metadata = { title: "Bleskovka" };

async function TakeQuizPageContent({ params }: { params: Promise<{ id: string }> }) {
  const session = await requireStudent();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();

  // Už odevzdáno → ukážeme vyhodnocení (i když je kvíz mezitím zavřený).
  const review = await getQuizReview(id, session.studentId);
  if (review) {
    return (
      <>
        <PageHeader eyebrow="vyhodnocení" title={review.title} />
        <QuizReview result={review.result} />
      </>
    );
  }

  const quiz = await getQuizForStudent(id);
  if (!quiz) notFound();
  return (
    <>
      <PageHeader eyebrow="bleskovka" title={quiz.title} description="Vyber vždy jednu odpověď. Odevzdat jde jen jednou." />
      <QuizPlayer quiz={quiz} />
    </>
  );
}

/** Statický shell s kostrou; obsah závislý na session a URL streamuje za <Suspense>. */
export default function TakeQuizPage(props: Parameters<typeof TakeQuizPageContent>[0]) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <TakeQuizPageContent {...props} />
    </Suspense>
  );
}
