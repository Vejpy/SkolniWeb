import type { Metadata } from "next";
import { Info } from "lucide-react";
import { StudentLoginForm, TeacherLoginForm } from "@/components/auth/LoginForms";
import { Logo } from "@/components/layout/Logo";
import { Card } from "@/components/ui/Card";
import styles from "./page.module.css";

export const metadata: Metadata = { title: "Přihlášení" };

/**
 * Statická stránka (SSG). Formuláře jsou klientské ostrůvky, přihlášení řeší Server Actions.
 * Přesměrování už přihlášených dělá proxy.ts, takže tady nečteme cookies.
 */
export default function LoginPage() {
  return (
    <div className={styles.page}>
      <div className={styles.top}>
        <Logo />
      </div>
      <main className={styles.wrap}>
        <h1 className={styles.title}>Kdo přichází?</h1>
        <p className={styles.sub}>vyber si dveře</p>
        <div className={styles.grid}>
          <Card className={styles.student}>
            <p className={styles.who}>Jsem žák</p>
            <p className="muted small" style={{ marginBottom: "1rem" }}>
              Žádné heslo – stačí kód z lístečku.
            </p>
            <StudentLoginForm />
          </Card>
          <Card className={styles.teacher}>
            <p className={styles.who}>Jsem učitel</p>
            <p className="muted small" style={{ marginBottom: "1rem" }}>
              Přístup do učitelského panelu.
            </p>
            <TeacherLoginForm />
            <p className={styles.note}>
              <Info size={14} aria-hidden />
              Ve školním provozu by se tu dalo přihlásit školním Google Workspace účtem. Pro ukázku používáme jeden účet z proměnných prostředí.
            </p>
          </Card>
        </div>
      </main>
    </div>
  );
}
