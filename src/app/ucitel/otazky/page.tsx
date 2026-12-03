import type { Metadata } from "next";
import { Monitor } from "lucide-react";
import { LiveRefresh } from "@/components/common/LiveRefresh";
import { QuestionItem } from "@/components/questions/QuestionItem";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { requireTeacher } from "@/lib/auth/dal";
import { listQuestions } from "@/lib/data/questions";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui/PageSkeleton";

export const metadata: Metadata = { title: "Dotazy žáků" };

async function QuestionsPageContent() {
  await requireTeacher();
  const [open, answered] = await Promise.all([listQuestions("open"), listQuestions("answered", 20)]);
  return (
    <>
      <PageHeader
        eyebrow="schránka na dotazy"
        title="Dotazy žáků"
        description="Žáci se ptají anonymně. Na začátku hodiny je projděte – nejlépe v režimu tabule na projektoru."
        actions={
          <ButtonLink href="/ucitel/otazky/tabule" variant="primary" icon={<Monitor aria-hidden />} aria-disabled={open.length === 0} data-tour="board-mode">
            Spustit režim tabule
          </ButtonLink>
        }
      />
      <div className="stack-lg">
        <Card title={`Otevřené (${open.length})`} flush aside={<LiveRefresh seconds={20} />} data-tour="open-questions">
          {open.length ? open.map((q) => <QuestionItem key={q.id} question={q} mode="teacher" />) : <div style={{ padding: "1rem" }}><EmptyState title="Schránka je prázdná">Nikdo se zatím na nic neptal.</EmptyState></div>}
        </Card>
        <Card title="Probrané" flush>
          {answered.length ? answered.map((q) => <QuestionItem key={q.id} question={q} mode="teacher" />) : <div style={{ padding: "1rem" }}><EmptyState title="Ještě nic neprobráno" /></div>}
        </Card>
      </div>
    </>
  );
}

/** Statický shell s kostrou; obsah závislý na session streamuje za <Suspense>. */
export default function QuestionsPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <QuestionsPageContent />
    </Suspense>
  );
}
