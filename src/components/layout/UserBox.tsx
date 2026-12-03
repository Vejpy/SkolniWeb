import styles from "./AppShell.module.css";
import { LogoutButton } from "./LogoutButton";

export function UserBox({ name }: { name: string }) {
  return (
    <div className={styles.user}>
      <span className={styles.userName}>{name}</span>
      <LogoutButton className={styles.logout} />
    </div>
  );
}

export function UserBoxFallback() {
  return <div className={styles.user} aria-hidden style={{ minHeight: "4.2rem" }} />;
}
