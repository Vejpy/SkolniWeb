import type { Metadata } from "next";
import { Dices, Timer } from "lucide-react";
import { ClassTimer } from "@/components/tools/ClassTimer";
import { RandomPicker } from "@/components/tools/RandomPicker";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { requireTeacher } from "@/lib/auth/dal";
import { listStudents } from "@/lib/data/students";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui/PageSkeleton";

export const metadata: Metadata = { title: "Do hodiny" };

/** Jména se načtou na serveru, samotné nástroje běží v prohlížeči. */
async function ToolsPageContent() {
  await requireTeacher();
  const students = await listStudents();
  return (
    <>
      <PageHeader eyebrow="pomocníci do hodiny" title="Do hodiny" description="Losovátko a minutka – dobře vypadají i na projektoru." />
      <div className="grid-2">
        <Card title="Losovátko" icon={<Dices aria-hidden />}>
          <RandomPicker names={students.map((s) => s.name)} />
        </Card>
        <Card title="Minutka" icon={<Timer aria-hidden />}>
          <ClassTimer />
        </Card>
      </div>
    </>
  );
}

/** Statický shell s kostrou; obsah závislý na session streamuje za <Suspense>. */
export default function ToolsPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ToolsPageContent />
    </Suspense>
  );
}
