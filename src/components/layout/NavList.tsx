import Link from "next/link";
import styles from "./SideNav.module.css";
import { STUDENT_NAV, TEACHER_NAV, TEACHER_NAV_FOOT, type NavItem } from "./navigation";

export interface NavListProps {
  role: "teacher" | "student";
  /** Aktuální cesta; bez ní se nic nezvýrazní (statická verze do shellu). */
  pathname?: string;
  counts?: Record<string, number>;
  onNavigate?: () => void;
}

/**
 * Čistě prezentační seznam odkazů – bez hooků, takže ho jde vykreslit
 * na serveru do statického shellu (fallback) i v klientské SideNav.
 */
export function NavList({ role, pathname, counts = {}, onNavigate }: NavListProps) {
  const items = role === "teacher" ? TEACHER_NAV : STUDENT_NAV;

  const render = (item: NavItem) => {
    const active = pathname !== undefined && (item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`));
    const Icon = item.icon;
    const count = counts[item.href];
    return (
      <Link
        key={item.href}
        href={item.href}
        className={`${styles.item} ${active ? styles.active : ""}`}
        aria-current={active ? "page" : undefined}
        data-tour={item.tour}
        onClick={onNavigate}
      >
        <Icon aria-hidden />
        {item.label}
        {count ? <span className={styles.count}>{count}</span> : null}
      </Link>
    );
  };

  return (
    <nav className={styles.nav} aria-label="Sekce">
      {items.map(render)}
      {role === "teacher" && (
        <>
          <div className={styles.divider} />
          {TEACHER_NAV_FOOT.map(render)}
        </>
      )}
    </nav>
  );
}
