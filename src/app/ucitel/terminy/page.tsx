import type { Metadata } from "next";
import { CalendarPlus, Rss } from "lucide-react";
import { CopyButton } from "@/components/common/CopyButton";
import { EventForm } from "@/components/events/EventForm";
import { EventList } from "@/components/events/EventList";
import { GoogleCalendarEmbed } from "@/components/google/GoogleCalendarEmbed";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { requireTeacher } from "@/lib/auth/dal";
import { listPastEvents, listUpcomingEvents } from "@/lib/data/events";
import { todayISO } from "@/lib/format";
import { subscribeUrl } from "@/lib/google/calendar";
import { publicEnv } from "@/lib/public-env";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui/PageSkeleton";

export const metadata: Metadata = { title: "Testy a úkoly" };

async function EventsPageContent() {
  await requireTeacher();
  const today = todayISO();
  const [upcoming, past] = await Promise.all([listUpcomingEvents(today, 50), listPastEvents(today)]);
  const icsUrl = `${publicEnv.siteUrl}/kalendar.ics`;

  return (
    <>
      <PageHeader
        eyebrow="rozvrh"
        title="Testy, úkoly a akce"
        description="Co sem zapíšete, uvidí žáci, rodiče na nástěnce i v Google Kalendáři (přes odebíraný ICS feed)."
      />
      <div className="stack-lg">
        <div className="grid-2">
          <Card title="Přidat termín">
            <EventForm defaultDate={today} />
          </Card>
          <Card title="Propojení s Google Kalendářem" tone="tint" data-tour="gcal-subscribe">
            <div className="stack">
              <p className="small">
                Odkaz níže otevře Google Kalendář a nabídne odebírání kalendáře třídy. Nové testy se tam objeví samy – stačí to udělat jednou.
              </p>
              <div className="row">
                <ButtonLink href={subscribeUrl(icsUrl)} external variant="primary" icon={<CalendarPlus aria-hidden />}>
                  Odebírat v Google Kalendáři
                </ButtonLink>
                <CopyButton text={icsUrl} label="Kopírovat adresu ICS" />
              </div>
              <p className="muted small">
                <Rss size={12} aria-hidden /> {icsUrl}
              </p>
            </div>
          </Card>
        </div>
        <Card title="Naplánované" flush>
          <EventList events={upcoming} editable />
        </Card>
        <section className="stack">
          <h2>Google Kalendář třídy</h2>
          <GoogleCalendarEmbed />
        </section>
        <Card title="Proběhlé" flush>
          <EventList events={past} editable emptyText="Zatím nic neproběhlo." />
        </Card>
      </div>
    </>
  );
}

/** Statický shell s kostrou; obsah závislý na session streamuje za <Suspense>. */
export default function EventsPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <EventsPageContent />
    </Suspense>
  );
}
