import {
  BookOpen,
  CalendarDays,
  CircleHelp,
  Dices,
  FolderOpen,
  Backpack,
  LayoutDashboard,
  MessageCircleQuestionMark,
  NotebookPen,
  Users,
  Zap,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Přesná shoda cesty (pro „Přehled"). */
  exact?: boolean;
  tour?: string;
}

export const TEACHER_NAV: NavItem[] = [
  { href: "/ucitel", label: "Přehled", icon: LayoutDashboard, exact: true, tour: "nav-prehled" },
  { href: "/ucitel/hodiny", label: "Hodiny", icon: BookOpen, tour: "nav-hodiny" },
  { href: "/ucitel/otazky", label: "Dotazy žáků", icon: MessageCircleQuestionMark, tour: "nav-otazky" },
  { href: "/ucitel/kvizy", label: "Bleskovky", icon: Zap, tour: "nav-kvizy" },
  { href: "/ucitel/terminy", label: "Testy a úkoly", icon: CalendarDays, tour: "nav-terminy" },
  { href: "/ucitel/materialy", label: "Materiály", icon: FolderOpen, tour: "nav-materialy" },
  { href: "/ucitel/zaci", label: "Žáci", icon: Users, tour: "nav-zaci" },
  { href: "/ucitel/rodice", label: "Pro rodiče", icon: Backpack, tour: "nav-rodice" },
  { href: "/ucitel/denik", label: "Deník třídy", icon: NotebookPen, tour: "nav-denik" },
  { href: "/ucitel/nastroje", label: "Do hodiny", icon: Dices, tour: "nav-nastroje" },
];

export const TEACHER_NAV_FOOT: NavItem[] = [{ href: "/navod", label: "Návod", icon: CircleHelp, tour: "nav-navod" }];

export const STUDENT_NAV: NavItem[] = [
  { href: "/zak", label: "Přehled", icon: LayoutDashboard, exact: true },
  { href: "/zak/hodiny", label: "Hodiny a dotazy", icon: BookOpen },
  { href: "/zak/kvizy", label: "Bleskovky", icon: Zap },
  { href: "/zak/terminy", label: "Testy a úkoly", icon: CalendarDays },
  { href: "/zak/materialy", label: "Materiály", icon: FolderOpen },
];
