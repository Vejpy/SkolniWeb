"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/**
 * Jemné „živé" obnovování SSR stránky (např. výsledky bleskovky během hodiny).
 * Volá router.refresh() – znovu vykreslí serverové komponenty, klientský stav zůstane.
 */
export function LiveRefresh({ seconds = 10 }: { seconds?: number }) {
  const router = useRouter();
  useEffect(() => {
    const id = setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, seconds * 1000);
    return () => clearInterval(id);
  }, [router, seconds]);
  return (
    <span className="muted small" aria-live="off">
      ● obnovuje se každých {seconds} s
    </span>
  );
}
