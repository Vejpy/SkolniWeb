import styles from "./Signature.module.css";

/** Podpis autora stránky – iniciály a rok (požadavek zadání). */
export function Signature({ initials = "TŠ", year = 2026, tone = "dark" }: { initials?: string; year?: number; tone?: "dark" | "light" }) {
  return (
    <span className={`${styles.sig} ${tone === "light" ? styles.light : ""}`} title={`Autor stránky: ${initials}, ${year}`}>
      {initials}
      <span className={styles.year}>{year}</span>
    </span>
  );
}
