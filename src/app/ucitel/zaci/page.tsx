import type { Metadata } from "next";
import { StudentForm } from "@/components/students/StudentForm";
import { StudentTable } from "@/components/students/StudentTable";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { Stat } from "@/components/ui/Stat";
import { requireTeacher } from "@/lib/auth/dal";
import { listStudentOverview } from "@/lib/data/students";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui/PageSkeleton";

export const metadata: Metadata = { title: "Žáci" };

async function StudentsPageContent() {
  await requireTeacher();
  const students = await listStudentOverview();
  const withAvg = students.filter((s) => s.quizAverage !== null);
  const avg = withAvg.length ? Math.round(withAvg.reduce((a, s) => a + (s.quizAverage ?? 0), 0) / withAvg.length) : null;
  const struggling = withAvg.filter((s) => (s.quizAverage ?? 100) < 50).length;
  const pending = students.reduce((a, s) => a + s.openNotes, 0);

  return (
    <>
      <PageHeader
        eyebrow="přehled třídy"
        title="Žáci"
        description="Každý žák má vlastní kód pro přihlášení. Kliknutím na jméno otevřete detail – tam mu můžete napsat, co si procvičit."
      />
      <div className="stack-lg">
        <div className="grid-3">
          <Stat value={students.length} label="žáků ve třídě" />
          <Stat value={avg === null ? "—" : `${avg} %`} label="průměr v bleskovkách" />
          <Stat value={struggling} label="pod 50 % v bleskovkách" hint={struggling ? "možná pomoct" : undefined} />
          <Stat value={pending} label="nesplněných „procvič si“" />
        </div>
        <div className="grid-2" style={{ gridTemplateColumns: "minmax(0, 2.2fr) minmax(260px, 1fr)" }}>
          <Card title="Třída" flush>
            <StudentTable students={students} />
          </Card>
          <Card title="Přidat žáka">
            <StudentForm />
          </Card>
        </div>
      </div>
    </>
  );
}

/** Statický shell s kostrou; obsah závislý na session streamuje za <Suspense>. */
export default function StudentsPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <StudentsPageContent />
    </Suspense>
  );
}
