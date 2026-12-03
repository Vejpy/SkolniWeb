import type { Metadata } from "next";
import { CalendarPlus } from "lucide-react";
import { cacheLife, cacheTag } from "next/cache";
import { EventList } from "@/components/events/EventList";
import { Section } from "@/components/home/Section";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { ReminderList } from "@/components/reminders/ReminderList";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PUBLIC_TAG } from "@/lib/cache-tags";
import { listUpcomingEvents } from "@/lib/data/events";
import { listUpcomingReminders } from "@/lib/data/reminders";
import { todayISO } from "@/lib/format";
import { subscribeUrl } from "@/lib/google/calendar";
import { publicEnv } from "@/lib/public-env";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Nástěnka pro rodiče",
  description: `Co má dítě mít s sebou a jaké testy čekají ${SITE.className}.`,
};

/** Veřejná nástěnka – v cache (statický shell), bez osobních údajů. Obnova jako u úvodní stránky. */
export default async function ParentsPage() {
  "use cache";
  cacheLife("minutes");
  cacheTag(PUBLIC_TAG);

  const today = todayISO();
  const [reminders, events] = await Promise.all([listUpcomingReminders(today), listUpcomingEvents(today, 10)]);

  return (
    <>
      <SiteHeader />
      <main>
        <Section title="Nástěnka pro rodiče" note={`${SITE.className} · aktualizováno průběžně`}>
          <p className="muted" style={{ maxWidth: "60ch", marginBottom: "1.5rem" }}>
            Tady visí, co má vaše dítě mít na příští hodiny s sebou nebo co je potřeba zařídit. Nic z toho není tajné – proto je stránka veřejná a bez
            jmen.
          </p>
          <ReminderList reminders={reminders} today={today} />
        </Section>

        <Section title="Testy a úkoly" note="ať vás nic nepřekvapí">
          <Card
            flush
            title="Co nás čeká"
            aside={
              <ButtonLink href={subscribeUrl(`${publicEnv.siteUrl}/kalendar.ics`)} external size="sm" variant="ghost" icon={<CalendarPlus aria-hidden />}>
                Odebírat v Google Kalendáři
              </ButtonLink>
            }
          >
            <EventList events={events} emptyText="Teď nic naplánovaného." />
          </Card>
        </Section>
      </main>
      <SiteFooter />
    </>
  );
}
