import { percent } from "@/lib/format";
import type { FeedbackSummary } from "@/types/feedback";
import styles from "./FeedbackMeter.module.css";

/** Souhrn anonymní zpětné vazby – učitel vidí jen součty. */
export function FeedbackMeter({ summary, size = "normal", showVerdict }: { summary: FeedbackSummary; size?: "normal" | "large"; showVerdict?: boolean }) {
  const { understood, partly, lost, total } = summary;
  if (total === 0) return <p className="muted small">Zatím nikdo nehlasoval.</p>;
  const lostShare = percent(lost + partly / 2, total);
  const verdict =
    lostShare >= 40 ? "Tohle chce zopakovat." : lostShare >= 20 ? "Pár lidí tápe – krátké opakování neuškodí." : "Většina to má. Jedeme dál.";
  return (
    <div className={`${styles.meter} ${size === "large" ? styles.large : ""}`}>
      {showVerdict && <p className={styles.verdict}>{verdict}</p>}
      <div className={styles.bar} role="img" aria-label={`Rozumí ${understood}, napůl ${partly}, nerozumí ${lost} z ${total}`}>
        <span className={styles.ok} style={{ width: `${percent(understood, total)}%` }} />
        <span className={styles.partly} style={{ width: `${percent(partly, total)}%` }} />
        <span className={styles.lost} style={{ width: `${percent(lost, total)}%` }} />
      </div>
      <div className={styles.legend}>
        <span><i className={`${styles.dot} ${styles.ok}`} />rozumí <b>{understood}</b></span>
        <span><i className={`${styles.dot} ${styles.partly}`} />napůl <b>{partly}</b></span>
        <span><i className={`${styles.dot} ${styles.lost}`} />nerozumí <b>{lost}</b></span>
        <span>· {total} hlasů</span>
      </div>
    </div>
  );
}
