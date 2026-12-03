"use client";

import { Check, ChevronLeft, ChevronRight, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, useTransition } from "react";
import { markQuestionDone } from "@/lib/actions/questions";
import type { Question } from "@/types/question";
import styles from "./QuestionBoard.module.css";

/**
 * Režim tabule – dotazy jeden po druhém přes celou obrazovku (na projektor).
 * Ovládání: šipky ← →, mezerník = probráno, Esc = zavřít.
 */
export function QuestionBoard({ questions, backHref }: { questions: Pick<Question, "id" | "text" | "lessonTopic">[]; backHref: string }) {
  const router = useRouter();
  const [items, setItems] = useState(questions);
  const [index, setIndex] = useState(0);
  const [pending, startTransition] = useTransition();
  const current = items[index];

  const next = useCallback(() => setIndex((i) => Math.min(i + 1, Math.max(items.length - 1, 0))), [items.length]);
  const prev = useCallback(() => setIndex((i) => Math.max(i - 1, 0)), []);
  const close = useCallback(() => router.push(backHref), [router, backHref]);

  const done = useCallback(() => {
    if (!current) return;
    const id = current.id;
    setItems((list) => list.filter((q) => q.id !== id));
    setIndex((i) => Math.max(0, Math.min(i, items.length - 2)));
    startTransition(() => markQuestionDone(id));
  }, [current, items.length]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") prev();
      else if (e.key === "Escape") close();
      else if (e.key === " ") {
        e.preventDefault();
        done();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev, close, done]);

  return (
    <div className={styles.board} role="dialog" aria-label="Dotazy na tabuli">
      <div className={styles.top}>
        <span>Dotazy ze schránky · anonymně</span>
        <span className={styles.counter}>{items.length ? `${index + 1} / ${items.length}` : "hotovo"}</span>
      </div>
      <div className={styles.center}>
        {current ? (
          <div>
            <p className={styles.text} data-tour="board-text">„{current.text}“</p>
            {current.lessonTopic && <p className={styles.topic}>k hodině: {current.lessonTopic}</p>}
          </div>
        ) : (
          <p className={styles.done}>Všechno probráno. Můžeme začít.</p>
        )}
      </div>
      <div className={styles.bottom}>
        <button className={styles.btn} onClick={prev} disabled={index === 0 || !current}>
          <ChevronLeft aria-hidden /> Předchozí
        </button>
        <button className={`${styles.btn} ${styles.primary}`} onClick={done} disabled={!current || pending} data-tour="board-done">
          <Check aria-hidden /> Probráno
        </button>
        <button className={styles.btn} onClick={next} disabled={!current || index >= items.length - 1}>
          Další <ChevronRight aria-hidden />
        </button>
        <button className={styles.btn} onClick={close}>
          <X aria-hidden /> Zavřít
        </button>
      </div>
    </div>
  );
}
