import Link from "next/link";
import { Signature } from "./Signature";
import styles from "./SiteFooter.module.css";

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.links}>
          <Link href="/rodice">Nástěnka pro rodiče</Link>
          <Link href="/navod">Návod pro učitele</Link>
          <a href="/kalendar.ics">Kalendář (ICS)</a>
        </div>
        <p>
          Třídní web postavený na Next.js, Neon a nástrojích Google · <Signature />
        </p>
      </div>
    </footer>
  );
}
