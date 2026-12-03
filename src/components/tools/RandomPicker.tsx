"use client";

import { RotateCcw, Shuffle } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import styles from "./RandomPicker.module.css";

/**
 * Losovátko – kdo jde k tabuli. Běží celé v prohlížeči (CSR).
 * Vylosovaný se do konce kola nevylosuje znovu; kliknutím na jméno ho lze vyřadit (nepřítomen).
 */
export function RandomPicker({ names }: { names: string[] }) {
  const [present, setPresent] = useState<Set<string>>(() => new Set(names));
  const [used, setUsed] = useState<Set<string>>(() => new Set());
  const [shown, setShown] = useState<string | null>(null);
  const [rolling, setRolling] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearInterval(timer.current);
  }, []);

  const pool = names.filter((n) => present.has(n) && !used.has(n));

  function draw() {
    if (pool.length === 0 || rolling) return;
    setRolling(true);
    let ticks = 0;
    timer.current = setInterval(() => {
      setShown(pool[Math.floor(Math.random() * pool.length)]);
      ticks += 1;
      if (ticks > 14) {
        if (timer.current) clearInterval(timer.current);
        const winner = pool[Math.floor(Math.random() * pool.length)];
        setShown(winner);
        setUsed((u) => new Set(u).add(winner));
        setRolling(false);
      }
    }, 70);
  }

  const togglePresent = (n: string) =>
    setPresent((p) => {
      const next = new Set(p);
      if (next.has(n)) next.delete(n);
      else next.add(n);
      return next;
    });

  return (
    <div className={styles.picker} data-tour="random-picker">
      <div className={styles.stage} aria-live="polite">
        {shown ? <span className={`${styles.name} ${rolling ? styles.rolling : ""}`}>{shown}</span> : <span className={styles.idle}>Kdo půjde k tabuli?</span>}
      </div>
      <div className="row">
        <Button variant="primary" icon={<Shuffle aria-hidden />} onClick={draw} disabled={rolling || pool.length === 0}>
          Losovat
        </Button>
        <Button icon={<RotateCcw aria-hidden />} onClick={() => { setUsed(new Set()); setShown(null); }}>
          Nové kolo
        </Button>
        <span className="muted small">ve hře {pool.length} z {present.size}</span>
      </div>
      <div className={styles.pool}>
        {names.map((n) => (
          <button key={n} type="button" className={`${styles.chip} ${used.has(n) ? styles.used : ""}`} aria-pressed={present.has(n)} onClick={() => togglePresent(n)} title="Kliknutím označíš jako nepřítomného">
            {n}
          </button>
        ))}
      </div>
    </div>
  );
}
