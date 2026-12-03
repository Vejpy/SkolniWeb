import { Trash2 } from "lucide-react";
import { ConfirmButton } from "@/components/form/ConfirmButton";
import { EmptyState } from "@/components/ui/EmptyState";
import { StickyNote } from "@/components/ui/StickyNote";
import { deleteReminder } from "@/lib/actions/reminders";
import { formatLongDate, relativeDays } from "@/lib/format";
import type { Reminder } from "@/types/reminder";
import styles from "./ReminderList.module.css";

/** Připomínky jako lístečky na nástěnce. */
export function ReminderList({ reminders, editable, today }: { reminders: Reminder[]; editable?: boolean; today: string }) {
  if (reminders.length === 0) return <EmptyState title="Na nástěnce je prázdno">Nic speciálního s sebou není potřeba.</EmptyState>;
  return (
    <div className={styles.grid} data-tour="reminder-list">
      {reminders.map((r, i) => (
        <StickyNote key={r.id} variant={i % 3 === 2 ? "green" : "yellow"}>
          <span className={styles.when}>
            {formatLongDate(r.dueDate)} · {relativeDays(r.dueDate, today)}
          </span>
          {r.text}
          {editable && (
            <div className={styles.actions}>
              <ConfirmButton action={deleteReminder.bind(null, r.id)} confirm="Sundat lísteček z nástěnky?" icon={<Trash2 aria-hidden />}>
                Sundat
              </ConfirmButton>
            </div>
          )}
        </StickyNote>
      ))}
    </div>
  );
}
