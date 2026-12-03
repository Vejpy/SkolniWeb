import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatDateTime } from "@/lib/format";
import type { StudentOverview } from "@/types/student";
import styles from "./StudentTable.module.css";

function avgTone(v: number) {
  return v >= 75 ? styles.good : v >= 50 ? styles.mid : styles.low;
}

/** Přehled žáků – průměr z bleskovek, rozpracované vzkazy, poslední přihlášení. */
export function StudentTable({ students }: { students: StudentOverview[] }) {
  if (students.length === 0) return <EmptyState title="Zatím tu nikdo není">Přidej první žáky formulářem vpravo.</EmptyState>;
  return (
    <div className={styles.wrap}>
      <table className={styles.table} data-tour="student-table">
        <thead>
          <tr>
            <th>Jméno</th>
            <th>Kód</th>
            <th>Bleskovky</th>
            <th>Procvičování</th>
            <th>Naposledy</th>
          </tr>
        </thead>
        <tbody>
          {students.map((s) => (
            <tr key={s.id}>
              <td>
                <Link href={`/ucitel/zaci/${s.id}`} className={styles.name}>
                  {s.name}
                </Link>
              </td>
              <td>
                <span className={styles.code}>{s.accessCode}</span>
              </td>
              <td>
                {s.quizAverage === null ? (
                  <span className="muted small">—</span>
                ) : (
                  <div className={styles.avg}>
                    <div className={styles.avgBar} aria-hidden>
                      <span className={avgTone(s.quizAverage)} style={{ width: `${s.quizAverage}%` }} />
                    </div>
                    <span>{s.quizAverage} %</span>
                    <span className="muted small">({s.quizCount}×)</span>
                  </div>
                )}
              </td>
              <td>
                {s.openNotes > 0 ? <Badge tone="amber">{s.openNotes} čeká</Badge> : null} {s.doneNotes > 0 ? <Badge tone="green">{s.doneNotes} hotovo</Badge> : null}
                {s.openNotes + s.doneNotes === 0 && <span className="muted small">—</span>}
              </td>
              <td className="muted small">{s.lastSeenAt ? formatDateTime(s.lastSeenAt) : "ještě ne"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
