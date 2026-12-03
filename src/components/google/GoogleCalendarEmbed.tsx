import { calendarEmbedUrl } from "@/lib/google/calendar";
import { publicEnv } from "@/lib/public-env";
import { EmptyState } from "@/components/ui/EmptyState";
import { GoogleMark } from "./GoogleMark";
import styles from "./GoogleCalendarEmbed.module.css";

export interface GoogleCalendarEmbedProps {
  mode?: "MONTH" | "AGENDA" | "WEEK";
  height?: number;
  footer?: React.ReactNode;
}

/** Google Kalendář třídy (veřejný kalendář vložený přes iframe). */
export function GoogleCalendarEmbed({ mode = "MONTH", height, footer }: GoogleCalendarEmbedProps) {
  const id = publicEnv.googleCalendarId;
  if (!id) {
    return (
      <EmptyState title="Kalendář zatím není napojený">
        Doplň <code>NEXT_PUBLIC_GOOGLE_CALENDAR_ID</code> do proměnných prostředí.
      </EmptyState>
    );
  }
  return (
    <div className={styles.wrap} data-tour="google-calendar">
      <iframe
        className={styles.frame}
        style={height ? { height } : undefined}
        src={calendarEmbedUrl(id, mode)}
        title="Google Kalendář třídy"
        loading="lazy"
      />
      <div className={styles.bar}>
        <span className={styles.g}>
          <GoogleMark /> Google Kalendář
        </span>
        {footer}
      </div>
    </div>
  );
}
