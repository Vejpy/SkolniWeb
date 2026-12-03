import { ExternalLink, Trash2 } from "lucide-react";
import { ConfirmButton } from "@/components/form/ConfirmButton";
import { EmptyState } from "@/components/ui/EmptyState";
import { deletePracticeNote } from "@/lib/actions/students";
import { formatDateTime } from "@/lib/format";
import type { PracticeNote } from "@/types/student";
import { NoteToggle } from "./NoteToggle";
import styles from "./PracticeNoteList.module.css";

export function PracticeNoteList({ notes, mode }: { notes: PracticeNote[]; mode: "teacher" | "student" }) {
  if (notes.length === 0) {
    return <EmptyState title={mode === "student" ? "Nic navíc k procvičení" : "Zatím žádné vzkazy"} />;
  }
  return (
    <ul className={styles.list} data-tour="practice-list">
      {notes.map((n) => (
        <li key={n.id} className={`${styles.item} ${n.done ? styles.done : ""}`}>
          {mode === "student" ? <NoteToggle id={n.id} done={n.done} /> : <span className={`${styles.dot} ${n.done ? styles.dotDone : ""}`} aria-hidden />}
          <div>
            <p className={styles.text}>{n.text}</p>
            <p className={styles.meta}>
              {formatDateTime(n.createdAt)}
              {n.done && n.doneAt && ` · hotovo ${formatDateTime(n.doneAt)}`}
              {n.link && (
                <>
                  {" · "}
                  <a href={n.link} target="_blank" rel="noopener noreferrer">
                    cvičení <ExternalLink size={12} aria-hidden />
                  </a>
                </>
              )}
            </p>
          </div>
          {mode === "teacher" && (
            <ConfirmButton action={deletePracticeNote.bind(null, n.id)} confirm="Smazat vzkaz?" icon={<Trash2 aria-hidden />} title="Smazat">
              <span className="visually-hidden">Smazat</span>
            </ConfirmButton>
          )}
        </li>
      ))}
    </ul>
  );
}
