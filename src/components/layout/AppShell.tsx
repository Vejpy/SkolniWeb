import type { ReactNode } from "react";
import styles from "./AppShell.module.css";
import { Logo } from "./Logo";
import { MobileNav } from "./MobileNav";
import { Signature } from "./Signature";

export interface AppShellProps {
  role: "teacher" | "student";
  /** Navigace (obvykle <Suspense> s počty z DB). */
  nav: ReactNode;
  /** Jméno a odhlášení (čte session → za <Suspense>). */
  user: ReactNode;
  children: ReactNode;
}

/**
 * Rozvržení přihlášené části: „tabule" vlevo, obsah vpravo.
 * Samotný shell je statický – dynamické kousky dostává jako sloty zabalené v <Suspense>.
 */
export function AppShell({ role, nav, user, children }: AppShellProps) {
  const home = role === "teacher" ? "/ucitel" : "/zak";
  return (
    <div className={styles.shell}>
      <aside className={styles.sidebar} data-tour="sidebar">
        <div className={styles.brand}>
          <Logo tone="light" href={home} />
          <span className={styles.role}>{role === "teacher" ? "učitelský panel" : "žákovský panel"}</span>
        </div>
        {nav}
        {user}
        <div style={{ paddingLeft: "0.6rem" }}>
          <Signature tone="light" />
        </div>
      </aside>
      <div className={styles.main}>
        <div className={styles.mobileBar}>
          <Logo tone="light" href={home} />
          <MobileNav role={role} footer={user} />
        </div>
        <main className={styles.content}>{children}</main>
      </div>
    </div>
  );
}
