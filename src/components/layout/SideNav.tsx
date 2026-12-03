"use client";

import { usePathname } from "next/navigation";
import { NavList, type NavListProps } from "./NavList";

export type SideNavProps = Omit<NavListProps, "pathname">;

/**
 * Klientská jen kvůli usePathname (zvýraznění aktivní položky).
 * V layoutu je za <Suspense> – na dynamických cestách ([id]) není URL při prerenderu známá.
 */
export function SideNav(props: SideNavProps) {
  const pathname = usePathname();
  return <NavList {...props} pathname={pathname} />;
}
