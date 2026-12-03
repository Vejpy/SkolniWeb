import type { Metadata } from "next";
import { Suspense } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { NavList } from "@/components/layout/NavList";
import { SideNav } from "@/components/layout/SideNav";
import { UserBox, UserBoxFallback } from "@/components/layout/UserBox";
import { requireTeacher } from "@/lib/auth/dal";
import { countOpenQuestions } from "@/lib/data/questions";

export const metadata: Metadata = { title: { default: "Učitelský panel", template: "%s · Učitel · Naše třída" }, robots: { index: false } };

/**
 * Layout sám nic nečte – rám panelu je ve statickém shellu a vykreslí se okamžitě.
 * Části závislé na session (jméno, počet dotazů) streamují za <Suspense>.
 * Stránky pod ním ověřují roli samy (DAL), proxy.ts dělá jen rychlé přesměrování.
 */
export default function TeacherLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell
      role="teacher"
      nav={
        <Suspense fallback={<NavList role="teacher" />}>
          <TeacherNav />
        </Suspense>
      }
      user={
        <Suspense fallback={<UserBoxFallback />}>
          <TeacherUser />
        </Suspense>
      }
    >
      {children}
    </AppShell>
  );
}

async function TeacherNav() {
  await requireTeacher();
  const open = await countOpenQuestions();
  return <SideNav role="teacher" counts={{ "/ucitel/otazky": open }} />;
}

async function TeacherUser() {
  const session = await requireTeacher();
  return <UserBox name={session.name} />;
}
