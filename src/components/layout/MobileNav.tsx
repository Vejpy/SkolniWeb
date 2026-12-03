"use client";

import { Menu, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import styles from "./MobileNav.module.css";
import { SideNav } from "./SideNav";

export function MobileNav({ role, footer }: { role: "teacher" | "student"; footer?: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className={styles.toggle} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        {open ? <X aria-hidden /> : <Menu aria-hidden />} Menu
      </button>
      {open && (
        <div className={styles.panel}>
          <SideNav role={role} onNavigate={() => setOpen(false)} />
          {footer}
        </div>
      )}
    </>
  );
}
