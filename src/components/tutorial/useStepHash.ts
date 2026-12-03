"use client";

import { useCallback, useSyncExternalStore } from "react";

const PREFIX = "#krok-";
const EVENT = "navod:krok";

function subscribe(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  window.addEventListener(EVENT, onChange);
  return () => {
    window.removeEventListener("hashchange", onChange);
    window.removeEventListener(EVENT, onChange);
  };
}

const readHash = () => window.location.hash;
/** Na serveru (a při hydrataci) hash neznáme → začínáme prvním krokem. */
const readServerHash = () => "";

/**
 * Aktuální krok návodu uložený v URL (`/navod#krok-dotazy`), takže jde poslat
 * odkaz přímo na konkrétní krok. Přepnutí nepřidává záznamy do historie.
 */
export function useStepHash(ids: readonly string[]) {
  const hash = useSyncExternalStore(subscribe, readHash, readServerHash);
  const found = hash.startsWith(PREFIX) ? ids.indexOf(decodeURIComponent(hash.slice(PREFIX.length))) : -1;
  const index = Math.max(0, found);

  const go = useCallback(
    (next: number) => {
      const i = Math.min(ids.length - 1, Math.max(0, next));
      window.history.replaceState(window.history.state, "", `${PREFIX}${ids[i]}`);
      window.dispatchEvent(new Event(EVENT));
    },
    [ids],
  );

  return [index, go] as const;
}
