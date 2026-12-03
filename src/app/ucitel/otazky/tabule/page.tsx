import type { Metadata } from "next";
import { QuestionBoard } from "@/components/questions/QuestionBoard";
import { requireTeacher } from "@/lib/auth/dal";
import { listQuestions } from "@/lib/data/questions";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui/PageSkeleton";

export const metadata: Metadata = { title: "Dotazy na tabuli" };

/** Data se načtou na serveru (SSR), procházení řeší klientská komponenta. */
async function BoardPageContent() {
  await requireTeacher();
  const open = await listQuestions("open");
  return <QuestionBoard questions={open.map(({ id, text, lessonTopic }) => ({ id, text, lessonTopic }))} backHref="/ucitel/otazky" />;
}

/** Statický shell s kostrou; obsah závislý na session streamuje za <Suspense>. */
export default function BoardPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <BoardPageContent />
    </Suspense>
  );
}
