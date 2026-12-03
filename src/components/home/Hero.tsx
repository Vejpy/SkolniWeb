import { ArrowRight, Backpack } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { StickyNote } from "@/components/ui/StickyNote";
import { formatLongDate, relativeDays } from "@/lib/format";
import { SITE } from "@/lib/site";
import type { ClassEvent } from "@/types/event";
import type { Reminder } from "@/types/reminder";
import styles from "./Hero.module.css";

export function Hero({ nextTest, nextReminder, today }: { nextTest: ClassEvent | null; nextReminder: Reminder | null; today: string }) {
  return (
    <section className={styles.hero}>
      <div className={styles.inner}>
        <div>
          <p className={styles.kicker}>
            {SITE.className} · školní rok {SITE.schoolYear}
          </p>
          <h1 className={styles.title}>
            Naše{" "}
            <span className={styles.underline}>
              třída
              <svg viewBox="0 0 200 20" preserveAspectRatio="none" aria-hidden>
                <path d="M3 14 C 50 4, 120 6, 197 9" stroke="#3c9463" strokeWidth="5" fill="none" strokeLinecap="round" />
              </svg>
            </span>
          </h1>
          <p className={styles.lead}>
            Co nás čeká, co jsme probrali a co si přinést. Žáci tu najdou materiály z hodin a bleskovky, rodiče nástěnku s připomínkami.
          </p>
          <div className={styles.actions}>
            <ButtonLink href="/prihlaseni" variant="primary" icon={<ArrowRight aria-hidden />}>
              Vstoupit do třídy
            </ButtonLink>
            <ButtonLink href="/rodice" icon={<Backpack aria-hidden />}>
              Nástěnka pro rodiče
            </ButtonLink>
          </div>
        </div>
        <div className={styles.aside}>
          {nextTest && (
            <StickyNote>
              <span className={styles.next}>Nejbližší test · {relativeDays(nextTest.date, today)}</span>
              {nextTest.title}
            </StickyNote>
          )}
          {nextReminder && (
            <StickyNote variant="green">
              <span className={styles.next}>S sebou na {formatLongDate(nextReminder.dueDate)}</span>
              {nextReminder.text}
            </StickyNote>
          )}
        </div>
      </div>
    </section>
  );
}
