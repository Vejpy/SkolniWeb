"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef } from "react";
import { ArrowLeft, ArrowRight, ExternalLink, Lock } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { StickyNote } from "@/components/ui/StickyNote";
import type { TutorialSlide, TutorialStep } from "@/types/tutorial";
import { PenMarks } from "./PenMarks";
import { useStepHash } from "./useStepHash";
import styles from "./TutorialPlayer.module.css";

const VIEWER: Record<TutorialStep["as"], string> = {
  teacher: "pohled učitele",
  student: "pohled žáka",
  guest: "nepřihlášený návštěvník",
};

interface TutorialPlayerProps {
  slides: TutorialSlide[];
}

/**
 * Klikací návod: vlevo osnova, vpravo screenshot s poznámkami propiskou.
 * Ovládání myší, šipkami ← → i odkazem na konkrétní krok (#krok-…).
 */
export function TutorialPlayer({ slides }: TutorialPlayerProps) {
  const ids = useMemo(() => slides.map((s) => s.step.id), [slides]);
  const [index, go] = useStepHash(ids);
  const tocRef = useRef<HTMLElement>(null);
  const slide = slides[index];
  const { step } = slide;
  const isFirst = index === 0;
  const isLast = index === slides.length - 1;

  const chapters = useMemo(() => {
    const map = new Map<string, { slide: TutorialSlide; i: number }[]>();
    slides.forEach((s, i) => map.set(s.step.chapter, [...(map.get(s.step.chapter) ?? []), { slide: s, i }]));
    return [...map.entries()];
  }, [slides]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable]")) return;
      if (e.key === "ArrowRight") go(index + 1);
      else if (e.key === "ArrowLeft") go(index - 1);
      else return;
      e.preventDefault();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, go]);

  // Na mobilu je osnova vodorovná lišta – aktivní krok do ní posuneme.
  useEffect(() => {
    const nav = tocRef.current;
    const current = nav?.querySelector<HTMLElement>('[aria-current="step"]');
    if (!nav || !current || nav.scrollWidth <= nav.clientWidth) return;
    const left = current.getBoundingClientRect().left - nav.getBoundingClientRect().left + nav.scrollLeft - 16;
    nav.scrollTo({ left, behavior: "smooth" });
  }, [index]);

  // Vykreslujeme i sousední snímky (skryté), aby se přepnutí obešlo bez čekání na obrázek.
  const nearby = slides.map((s, i) => ({ s, i })).filter(({ i }) => Math.abs(i - index) <= 1);

  return (
    <div className={styles.player}>
      <nav ref={tocRef} className={styles.toc} aria-label="Kroky návodu">
        {chapters.map(([chapter, items]) => (
          <div key={chapter} className={styles.chapter}>
            <p className={styles.chapterName}>{chapter}</p>
            <ol className={styles.steps}>
              {items.map(({ slide: s, i }) => (
                <li key={s.step.id}>
                  <button
                    type="button"
                    className={`${styles.stepBtn} ${i < index ? styles.seen : ""}`}
                    aria-current={i === index ? "step" : undefined}
                    onClick={() => go(i)}
                  >
                    <span className={styles.num}>{i + 1}</span>
                    <span>{s.step.title}</span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
        ))}
      </nav>

      <article className={styles.stage} aria-labelledby="navod-krok">
        <header className={styles.head}>
          <p className={styles.kicker}>
            Krok {index + 1} z {slides.length} · {step.chapter}
          </p>
          <h2 id="navod-krok" className={styles.title}>
            {step.title}
          </h2>
        </header>

        <figure className={styles.figure}>
          <div className={styles.frame}>
            <div className={styles.bar} aria-hidden>
              <span className={styles.dots}>
                <i />
                <i />
                <i />
              </span>
              <span className={styles.address}>
                <Lock />
                {step.path}
              </span>
              <span className={styles.viewer}>{VIEWER[step.as]}</span>
            </div>
            <div className={styles.canvas} style={{ aspectRatio: `${slide.canvas.width} / ${slide.canvas.height}` }}>
              {nearby.map(({ s, i }) =>
                s.image ? (
                  <Image
                    key={s.step.id}
                    src={s.image}
                    alt={i === index ? `Snímek obrazovky – ${s.step.title}` : ""}
                    aria-hidden={i !== index || undefined}
                    fill
                    sizes="(max-width: 960px) 100vw, 880px"
                    loading="eager"
                    className={`${styles.shot} ${i === index ? styles.current : ""}`}
                  />
                ) : null,
              )}
              {!slide.image && <p className={styles.missing}>Snímek zatím chybí – spusťte npm run tutorial:shots.</p>}
              <PenMarks key={step.id} canvas={slide.canvas} marks={slide.marks} />
            </div>
          </div>
          <figcaption className="visually-hidden">Červeně jsou zakroužkovaná místa, o kterých mluví text.</figcaption>
        </figure>

        <div className={styles.text}>
          <div className={styles.body}>
            <p>{step.body}</p>
            <Link href={step.path} className={styles.open}>
              Otevřít tuto stránku v aplikaci <ExternalLink aria-hidden />
            </Link>
          </div>
          {step.tip && (
            <aside className={styles.tip}>
              <StickyNote>{step.tip}</StickyNote>
            </aside>
          )}
        </div>

        <div className={styles.controls}>
          <Button onClick={() => go(index - 1)} disabled={isFirst} icon={<ArrowLeft aria-hidden />}>
            Předchozí
          </Button>
          <div
            className={styles.progress}
            role="progressbar"
            aria-label="Postup návodem"
            aria-valuemin={1}
            aria-valuemax={slides.length}
            aria-valuenow={index + 1}
          >
            <span style={{ width: `${((index + 1) / slides.length) * 100}%` }} />
          </div>
          {isLast ? (
            <ButtonLink href="/prihlaseni" variant="primary">
              Hotovo – jdu to zkusit
            </ButtonLink>
          ) : (
            <Button variant="primary" onClick={() => go(index + 1)}>
              Další <ArrowRight aria-hidden />
            </Button>
          )}
        </div>
        <p className={styles.keys}>
          Tip: krokovat jde i šipkami <kbd>←</kbd> <kbd>→</kbd> na klávesnici.
        </p>
      </article>
    </div>
  );
}
