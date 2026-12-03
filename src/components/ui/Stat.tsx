import Link from "next/link";
import type { ReactNode } from "react";
import styles from "./Stat.module.css";

export interface StatProps {
  value: ReactNode;
  label: string;
  hint?: string;
  href?: string;
  "data-tour"?: string;
}

export function Stat({ value, label, hint, href, ...rest }: StatProps) {
  const inner = (
    <>
      <span className={styles.value}>{value}</span>
      <span className={styles.label}>{label}</span>
      {hint && <span className={styles.hint}>{hint}</span>}
    </>
  );
  return href ? (
    <Link href={href} className={styles.stat} {...rest}>
      {inner}
    </Link>
  ) : (
    <div className={styles.stat} {...rest}>
      {inner}
    </div>
  );
}
