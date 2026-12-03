import type { HTMLAttributes, ReactNode } from "react";
import styles from "./Card.module.css";

export interface CardProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  title?: ReactNode;
  icon?: ReactNode;
  aside?: ReactNode;
  /** Bez vnitřního odsazení – pro tabulky a seznamy přes celou šířku. */
  flush?: boolean;
  tone?: "default" | "tint";
}

export function Card({ title, icon, aside, flush, tone = "default", className, children, ...rest }: CardProps) {
  const cls = [styles.card, flush && styles.flush, tone === "tint" && styles.tint, className].filter(Boolean).join(" ");
  return (
    <section className={cls} {...rest}>
      {(title || aside) && (
        <header className={styles.header}>
          {title && (
            <h2 className={styles.title}>
              {icon}
              {title}
            </h2>
          )}
          {aside && <div className={styles.aside}>{aside}</div>}
        </header>
      )}
      <div className={styles.body}>{children}</div>
    </section>
  );
}
