import type { Metadata } from "next";
import { CalendarPlus } from "lucide-react";
import { EventList } from "@/components/events/EventList";
import { GoogleCalendarEmbed } from "@/components/google/GoogleCalendarEmbed";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { requireStudent } from "@/lib/auth/dal";
import { listUpcomingEvents } from "@/lib/data/events";
import { todayISO } from "@/lib/format";
import { subscribeUrl } from "@/lib/google/calendar";
import { publicEnv } from "@/lib/public-env";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui/PageSkeleton";

export const metadata: Metadata = { title: "Testy a úkoly" };

async function StudentEventsPageContent() {
  await requireStudent();
  const events = await listUpcomingEvents(todayISO(), 30);
  return (
    <>
      <PageHeader
        eyebrow="rozvrh"
        title="Testy a úkoly"
        description="Každý termín si můžeš poslat do svého Google Kalendáře, nebo rovnou odebírat celý kalendář třídy."
        actions={
          <ButtonLink href={subscribeUrl(`${publicEnv.siteUrl}/kalendar.ics`)} external variant="primary" icon={<CalendarPlus aria-hidden />}>
            Odebírat kalendář třídy
          </ButtonLink>
        }
      />
      <div className="stack-lg">
        <Card title="Co nás čeká" flush>
          <EventList events={events} />
        </Card>
        <GoogleCalendarEmbed />
      </div>
    </>
  );
}

/** Statický shell s kostrou; obsah závislý na session streamuje za <Suspense>. */
export default function StudentEventsPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <StudentEventsPageContent />
    </Suspense>
  );
}
