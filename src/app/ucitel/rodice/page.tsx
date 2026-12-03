import type { Metadata } from "next";
import { ExternalLink, Mail } from "lucide-react";
import { CopyButton } from "@/components/common/CopyButton";
import { ReminderForm } from "@/components/reminders/ReminderForm";
import { ReminderList } from "@/components/reminders/ReminderList";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { requireTeacher } from "@/lib/auth/dal";
import { listUpcomingReminders } from "@/lib/data/reminders";
import { addDaysISO, formatLongDate, todayISO } from "@/lib/format";
import { gmailComposeUrl } from "@/lib/google/gmail";
import { publicEnv } from "@/lib/public-env";
import { SITE } from "@/lib/site";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui/PageSkeleton";

export const metadata: Metadata = { title: "Pro rodiče" };

async function TeacherParentsPageContent() {
  await requireTeacher();
  const today = todayISO();
  const reminders = await listUpcomingReminders(today);
  const text = reminders.length
    ? `Dobrý den,\n\nposílám připomínky na nejbližší dny:\n\n${reminders.map((r) => `• ${formatLongDate(r.dueDate)}: ${r.text}`).join("\n")}\n\nVše je také na nástěnce: ${publicEnv.siteUrl}/rodice\n\nDěkuji`
    : "";

  return (
    <>
      <PageHeader
        eyebrow="nástěnka"
        title="Připomínky pro rodiče"
        description="Co má dítě mít s sebou nebo co je potřeba zařídit. Lístečky visí na veřejné nástěnce bez jmen."
        actions={
          <ButtonLink href="/rodice" external icon={<ExternalLink aria-hidden />}>
            Veřejná nástěnka
          </ButtonLink>
        }
      />
      <div className="stack-lg">
        <div className="grid-2">
          <Card title="Nový lísteček">
            <ReminderForm defaultDate={addDaysISO(today, 1)} />
          </Card>
          <Card title="Rozeslat e-mailem" tone="tint" data-tour="gmail-share">
            <div className="stack">
              <p className="small">Otevře Gmail s předvyplněným e-mailem se všemi aktuálními připomínkami. Adresáty (např. skupinu rodičů {SITE.className}) doplníte sami.</p>
              <div className="row">
                <ButtonLink href={gmailComposeUrl(`Připomínky – ${SITE.className}`, text)} external variant="primary" icon={<Mail aria-hidden />} aria-disabled={!reminders.length}>
                  Napsat v Gmailu
                </ButtonLink>
                {text && <CopyButton text={text} label="Kopírovat text" />}
              </div>
            </div>
          </Card>
        </div>
        <section className="stack">
          <h2>Aktuálně na nástěnce</h2>
          <ReminderList reminders={reminders} editable today={today} />
        </section>
      </div>
    </>
  );
}

/** Statický shell s kostrou; obsah závislý na session streamuje za <Suspense>. */
export default function TeacherParentsPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <TeacherParentsPageContent />
    </Suspense>
  );
}
