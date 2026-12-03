import { CalendarPlus, Trash2 } from "lucide-react";
import { ConfirmButton } from "@/components/form/ConfirmButton";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { deleteEvent } from "@/lib/actions/events";
import { relativeDays, todayISO } from "@/lib/format";
import { addToGoogleCalendarUrl } from "@/lib/google/calendar";
import { EVENT_KIND_LABELS, type ClassEvent, type EventKind } from "@/types/event";
import styles from "./EventList.module.css";

const TONES: Record<EventKind, BadgeTone> = { test: "red", ukol: "blue", akce: "green" };
const MONTHS = ["led", "úno", "bře", "dub", "kvě", "čvn", "čvc", "srp", "zář", "říj", "lis", "pro"];

export interface EventListProps {
  events: ClassEvent[];
  editable?: boolean;
  emptyText?: string;
}

/** Seznam testů/úkolů/akcí s odkazem „do Google Kalendáře". */
export function EventList({ events, editable, emptyText = "Nic naplánovaného." }: EventListProps) {
  if (events.length === 0) return <EmptyState title={emptyText} />;
  const today = todayISO();
  return (
    <ul className={styles.list} data-tour="event-list">
      {events.map((e) => {
        const [, m, d] = e.date.split("-");
        return (
          <li key={e.id} className={`${styles.item} ${e.kind === "test" ? styles.test : ""}`}>
            <div className={styles.date} aria-hidden>
              <span className={styles.day}>{Number(d)}.</span>
              <span className={styles.month}>{MONTHS[Number(m) - 1]}</span>
            </div>
            <div>
              <div className={styles.title}>{e.title}</div>
              <div className={styles.meta}>
                <Badge tone={TONES[e.kind]}>{EVENT_KIND_LABELS[e.kind]}</Badge>
                {e.subject && <span>{e.subject}</span>}
                <span>· {relativeDays(e.date, today)}</span>
              </div>
              {e.description && <p className={styles.desc}>{e.description}</p>}
            </div>
            <div className={styles.actions}>
              <a href={addToGoogleCalendarUrl(e)} target="_blank" rel="noopener noreferrer" data-tour="add-to-gcal">
                <CalendarPlus size={14} aria-hidden /> Do Google Kalendáře
              </a>
              {editable && (
                <ConfirmButton action={deleteEvent.bind(null, e.id)} confirm={`Smazat „${e.title}"?`} icon={<Trash2 aria-hidden />} title="Smazat">
                  <span className="visually-hidden">Smazat</span>
                </ConfirmButton>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
