import type { Metadata } from "next";
import { ExternalLink } from "lucide-react";
import { PostCard } from "@/components/posts/PostCard";
import { PostForm } from "@/components/posts/PostForm";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { requireTeacher } from "@/lib/auth/dal";
import { listPosts } from "@/lib/data/posts";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui/PageSkeleton";

export const metadata: Metadata = { title: "Deník třídy" };

async function DiaryPageContent() {
  await requireTeacher();
  const posts = await listPosts(30);
  return (
    <>
      <PageHeader
        eyebrow="blog / vlog"
        title="Deník třídy"
        description="Krátké zápisy z toho, co se ve třídě děje. Zobrazují se na veřejné úvodní stránce – i s videem z YouTube nebo Google Disku."
        actions={
          <ButtonLink href="/#denik" external icon={<ExternalLink aria-hidden />}>
            Zobrazit na webu
          </ButtonLink>
        }
      />
      <div className="stack-lg">
        <Card title="Nový zápis">
          <PostForm />
        </Card>
        <Card title="Zveřejněné">{posts.length ? posts.map((p) => <PostCard key={p.id} post={p} editable />) : <EmptyState title="Zatím nic" />}</Card>
      </div>
    </>
  );
}

/** Statický shell s kostrou; obsah závislý na session streamuje za <Suspense>. */
export default function DiaryPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <DiaryPageContent />
    </Suspense>
  );
}
