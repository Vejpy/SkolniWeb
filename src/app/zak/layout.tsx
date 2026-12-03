import type { Metadata } from "next";
import { Suspense } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { NavList } from "@/components/layout/NavList";
import { SideNav } from "@/components/layout/SideNav";
import { UserBox, UserBoxFallback } from "@/components/layout/UserBox";
import { requireStudent } from "@/lib/auth/dal";

export const metadata: Metadata = { title: { default: "Žákovský panel", template: "%s · Naše třída" }, robots: { index: false } };

/** Statický rám + jméno žáka streamované za <Suspense> (stejný vzor jako u učitele). */
export default function StudentLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell
      role="student"
      nav={
        <Suspense fallback={<NavList role="student" />}>
          <SideNav role="student" />
        </Suspense>
      }
      user={
        <Suspense fallback={<UserBoxFallback />}>
          <StudentUser />
        </Suspense>
      }
    >
      {children}
    </AppShell>
  );
}

async function StudentUser() {
  const session = await requireStudent();
  return <UserBox name={session.name} />;
}
