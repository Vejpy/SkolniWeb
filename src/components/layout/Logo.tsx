import Link from "next/link";
import styles from "./Logo.module.css";

/** Logo: malá tabule s křídou. Ručně kreslené SVG, žádná ikonka z balíčku. */
export function Logo({ href = "/", tone = "dark" }: { href?: string; tone?: "dark" | "light" }) {
  const board = tone === "light" ? "#f6f4ee" : "#1c3b2c";
  const chalk = tone === "light" ? "#1c3b2c" : "#f6f4ee";
  return (
    <Link href={href} className={styles.logo} aria-label="Naše třída – úvod">
      <svg className={styles.mark} viewBox="0 0 34 34" aria-hidden="true">
        <rect x="2" y="5" width="30" height="21" rx="3" fill={board} />
        <rect x="2" y="5" width="30" height="21" rx="3" fill="none" stroke="#8a6a3c" strokeWidth="2" />
        <path d="M8 13.5c2.5-2 5-2 7 .5s4.5 2.5 7 .3" fill="none" stroke={chalk} strokeWidth="1.8" strokeLinecap="round" />
        <path d="M8 19.5h9" stroke={chalk} strokeWidth="1.8" strokeLinecap="round" opacity="0.7" />
        <rect x="21" y="18.5" width="6" height="2.2" rx="1" fill="#3c9463" />
        <path d="M11 26l-3 5M23 26l3 5" stroke="#8a6a3c" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <span>
        Naše třída
      </span>
    </Link>
  );
}
