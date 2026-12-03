import type { Metadata } from "next";
import { DriveFolderEmbed } from "@/components/google/DriveFolderEmbed";
import { MaterialCard } from "@/components/materials/MaterialCard";
import { MaterialForm } from "@/components/materials/MaterialForm";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { requireTeacher } from "@/lib/auth/dal";
import { listLessonOptions } from "@/lib/data/lessons";
import { listMaterials } from "@/lib/data/materials";
import { formatShortDate } from "@/lib/format";
import { lessonLabel } from "@/lib/site";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui/PageSkeleton";

export const metadata: Metadata = { title: "Materiály" };

async function MaterialsPageContent() {
  await requireTeacher();
  const [materials, lessons] = await Promise.all([listMaterials(), listLessonOptions()]);
  return (
    <>
      <PageHeader
        eyebrow="Google Disk"
        title="Materiály z hodin"
        description="Pracovní listy, prezentace a videa. Soubory zůstávají na vašem Google Disku – sem vkládáte jen odkaz a žáci uvidí náhled."
      />
      <div className="stack-lg">
        <Card title="Přidat materiál">
          <MaterialForm lessons={lessons.map((l) => ({ id: l.id, label: lessonLabel(l, formatShortDate) }))} />
        </Card>
        <DriveFolderEmbed />
        {materials.length ? (
          <div className="grid-3" data-tour="material-grid">
            {materials.map((m) => (
              <MaterialCard key={m.id} material={m} editable />
            ))}
          </div>
        ) : (
          <EmptyState title="Zatím žádné materiály" />
        )}
      </div>
    </>
  );
}

/** Statický shell s kostrou; obsah závislý na session streamuje za <Suspense>. */
export default function MaterialsPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <MaterialsPageContent />
    </Suspense>
  );
}
