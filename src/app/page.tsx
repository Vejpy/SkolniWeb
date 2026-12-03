import { CalendarPlus, Rss } from "lucide-react";
import { cacheLife, cacheTag } from "next/cache";
import { EventList } from "@/components/events/EventList";
import { GoogleCalendarEmbed } from "@/components/google/GoogleCalendarEmbed";
import { Hero } from "@/components/home/Hero";
import { RoleCards } from "@/components/home/RoleCards";
import { Section } from "@/components/home/Section";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { PostCard } from "@/components/posts/PostCard";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { PUBLIC_TAG } from "@/lib/cache-tags";
import { listUpcomingEvents } from "@/lib/data/events";
import { listPosts } from "@/lib/data/posts";
import { listUpcomingReminders } from "@/lib/data/reminders";
import { todayISO } from "@/lib/format";
import { subscribeUrl } from "@/lib/google/calendar";
import { publicEnv } from "@/lib/public-env";

/**
 * Veřejná úvodní stránka – celá je v cache („use cache"), takže jde do statického shellu
 * a servíruje se z CDN (obdoba ISR). Obnoví se po pár minutách, nebo hned,
 * když učitel něco změní (Server Action zavolá updateTag("public")).
 */
export default async function HomePage() {
  "use cache";
  cacheLife("minutes");
  cacheTag(PUBLIC_TAG);

  const today = todayISO();
  const [events, posts, reminders] = await Promise.all([listUpcomingEvents(today, 6), listPosts(5), listUpcomingReminders(today, 1)]);
  const nextTest = events.find((e) => e.kind === "test") ?? null;

  return (
    <>
      <SiteHeader />
      <main>
        <Hero nextTest={nextTest} nextReminder={reminders[0] ?? null} today={today} />

        <Section id="denik" title="Deník třídy" note="co se u nás děje">
          <Card>
            {posts.length ? posts.map((p) => <PostCard key={p.id} post={p} />) : <EmptyState title="Deník je zatím prázdný" />}
          </Card>
        </Section>

        <Section id="rozvrh" title="Testy, úkoly a akce" note="propojeno s Google Kalendářem">
          <div className="grid-2">
            <Card
              title="Nejbližší termíny"
              flush
              aside={
                <a href={subscribeUrl(`${publicEnv.siteUrl}/kalendar.ics`)} target="_blank" rel="noopener noreferrer">
                  <CalendarPlus size={14} aria-hidden /> Odebírat v Google Kalendáři
                </a>
              }
            >
              <EventList events={events} emptyText="Žádné testy na obzoru." />
            </Card>
            <GoogleCalendarEmbed
              mode="AGENDA"
              height={360}
              footer={
                <a href="/kalendar.ics">
                  <Rss size={13} aria-hidden /> ICS feed
                </a>
              }
            />
          </div>
        </Section>

        <Section title="Pro koho to je">
          <RoleCards />
        </Section>
      </main>
      <SiteFooter />
    </>
  );
}
