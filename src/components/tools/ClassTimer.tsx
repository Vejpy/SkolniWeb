"use client";

import { Pause, Play, RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import styles from "./ClassTimer.module.css";

const PRESETS = [1, 3, 5, 10, 15];

/** Minutka pro samostatnou práci. Na konci krátce pípne (Web Audio). */
export function ClassTimer() {
  const [total, setTotal] = useState(5 * 60);
  const [left, setLeft] = useState(5 * 60);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setLeft((l) => l - 1), 1000);
    return () => clearInterval(id);
  }, [running]);

  useEffect(() => {
    if (left === 0 && running) beep();
  }, [left, running]);

  const abs = Math.abs(left);
  const label = `${left < 0 ? "+" : ""}${Math.floor(abs / 60)}:${String(abs % 60).padStart(2, "0")}`;

  return (
    <div className={`${styles.timer} ${left < 0 ? styles.over : ""}`} data-tour="class-timer">
      <div className={styles.face}>
        <div className={styles.fill} style={{ height: `${Math.max(0, Math.min(100, (1 - left / total) * 100))}%` }} />
        <span className={styles.time} aria-live="off">{label}</span>
      </div>
      <div className={styles.presets}>
        {PRESETS.map((m) => (
          <Button key={m} size="sm" onClick={() => { setTotal(m * 60); setLeft(m * 60); setRunning(false); }}>
            {m} min
          </Button>
        ))}
      </div>
      <div className="row">
        <Button variant="primary" icon={running ? <Pause aria-hidden /> : <Play aria-hidden />} onClick={() => setRunning((r) => !r)}>
          {running ? "Pauza" : "Start"}
        </Button>
        <Button icon={<RotateCcw aria-hidden />} onClick={() => { setLeft(total); setRunning(false); }}>
          Znovu
        </Button>
      </div>
    </div>
  );
}

function beep() {
  try {
    const ctx = new AudioContext();
    [0, 0.25, 0.5].forEach((t) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = 880;
      gain.gain.setValueAtTime(0.15, ctx.currentTime + t);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + t + 0.2);
      osc.connect(gain).connect(ctx.destination);
      osc.start(ctx.currentTime + t);
      osc.stop(ctx.currentTime + t + 0.2);
    });
  } catch {
    /* bez zvuku */
  }
}
