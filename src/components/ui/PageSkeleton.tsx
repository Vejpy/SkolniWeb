import styles from "./PageSkeleton.module.css";

/** Kostra stránky během streamování SSR (loading.tsx). */
export function PageSkeleton() {
  return (
    <div className={styles.wrap} aria-busy="true" aria-label="Načítám">
      <div className={`${styles.block} ${styles.title}`} />
      <div className={styles.row}>
        <div className={`${styles.block} ${styles.card}`} />
        <div className={`${styles.block} ${styles.card}`} />
        <div className={`${styles.block} ${styles.card}`} />
      </div>
      <div className={`${styles.block} ${styles.big}`} />
    </div>
  );
}
