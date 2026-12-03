import type { Metadata } from "next";
import { DriveFolderEmbed } from "@/components/google/DriveFolderEmbed";
import { MaterialCard } from "@/components/materials/MaterialCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { requireStudent } from "@/lib/auth/dal";
import { listMaterials } from "@/lib/data/materials";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui/PageSkeleton";

export const metadata: Metadata = { title: "Materiály" };

async function StudentMaterialsPageContent() {
  await requireStudent();
  const materials = await listMaterials();
  return (
    <>
      <PageHeader eyebrow="z hodin" title="Materiály" description="Pracovní listy, prezentace a videa z hodin. Náhled otevřeš přímo tady, originál je na Google Disku." />
      <div className="stack-lg">
        <DriveFolderEmbed />
        {materials.length ? (
          <div className="grid-3">
            {materials.map((m) => (
              <MaterialCard key={m.id} material={m} />
            ))}
          </div>
        ) : (
          <EmptyState title="Zatím tu nic není" />
        )}
      </div>
    </>
  );
}

/** Statický shell s kostrou; obsah závislý na session streamuje za <Suspense>. */
export default function StudentMaterialsPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <StudentMaterialsPageContent />
    </Suspense>
  );
}
