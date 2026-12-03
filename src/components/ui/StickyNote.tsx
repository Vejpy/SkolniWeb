import type { ReactNode } from "react";
import styles from "./StickyNote.module.css";

/** Ručně psaný „lísteček" – pro připomínky a vzkazy. */
export function StickyNote({ children, variant = "yellow" }: { children: ReactNode; variant?: "yellow" | "green" }) {
  return <div className={`${styles.note} ${variant === "green" ? styles.alt : ""}`}>{children}</div>;
}
