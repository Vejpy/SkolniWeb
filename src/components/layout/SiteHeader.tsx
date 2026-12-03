import Link from "next/link";
import { LogIn } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Logo } from "./Logo";
import styles from "./SiteHeader.module.css";

/** Hlavička veřejných stránek. Nečte cookies, aby stránky mohly zůstat statické (ISR). */
export function SiteHeader() {
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Logo />
        <nav className={styles.nav} aria-label="Hlavní">
          <Link href="/#denik" className={`${styles.link} ${styles.hideSm}`}>Deník</Link>
          <Link href="/#rozvrh" className={`${styles.link} ${styles.hideSm}`}>Rozvrh</Link>
          <Link href="/rodice" className={styles.link}>Pro rodiče</Link>
          <ButtonLink href="/prihlaseni" variant="primary" size="sm" icon={<LogIn aria-hidden />}>
            Přihlásit
          </ButtonLink>
        </nav>
      </div>
    </header>
  );
}
