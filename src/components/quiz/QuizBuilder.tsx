"use client";

import { Plus, Trash2, Zap } from "lucide-react";
import { useState } from "react";
import { ActionForm } from "@/components/form/ActionForm";
import { Checkbox, FieldRow, SelectField, TextField } from "@/components/form/Field";
import { Button } from "@/components/ui/Button";
import { createQuiz } from "@/lib/actions/quizzes";
import type { QuizQuestion } from "@/types/quiz";
import styles from "./QuizBuilder.module.css";

const blank = (): QuizQuestion => ({ prompt: "", options: ["", ""], correct: 0 });

/** Sestavení bleskovky – otázky se drží v klientském stavu a odešlou jako JSON. */
export function QuizBuilder({ lessons }: { lessons: { id: number; label: string }[] }) {
  const [questions, setQuestions] = useState<QuizQuestion[]>([blank()]);

  const update = (i: number, patch: Partial<QuizQuestion>) =>
    setQuestions((qs) => qs.map((q, j) => (j === i ? { ...q, ...patch } : q)));

  const setOption = (i: number, o: number, value: string) =>
    setQuestions((qs) => qs.map((q, j) => (j === i ? { ...q, options: q.options.map((x, k) => (k === o ? value : x)) } : q)));

  const removeOption = (i: number, o: number) =>
    setQuestions((qs) =>
      qs.map((q, j) =>
        j === i ? { ...q, options: q.options.filter((_, k) => k !== o), correct: q.correct === o ? 0 : q.correct > o ? q.correct - 1 : q.correct } : q,
      ),
    );

  return (
    <ActionForm action={createQuiz} submitLabel="Uložit bleskovku" submitIcon={<Zap aria-hidden />} resetOnSuccess={false} data-tour="quiz-builder">
      <FieldRow>
        <TextField label="Název" name="title" placeholder="Např. Rozcvička – zlomky" />
        <SelectField
          label="K hodině"
          name="lessonId"
          optional
          options={[{ value: "", label: "— bez hodiny —" }, ...lessons.map((l) => ({ value: String(l.id), label: l.label }))]}
        />
      </FieldRow>

      <input type="hidden" name="questions" value={JSON.stringify(questions)} />

      <div className={styles.list}>
        {questions.map((q, i) => (
          <fieldset key={i} className={styles.question}>
            <div className={styles.qhead}>
              <span className={styles.num}>{i + 1}.</span>
              <input
                className={styles.input}
                value={q.prompt}
                onChange={(e) => update(i, { prompt: e.target.value })}
                placeholder="Otázka"
                aria-label={`Otázka ${i + 1}`}
              />
              {questions.length > 1 && (
                <button type="button" className={styles.icon} onClick={() => setQuestions((qs) => qs.filter((_, j) => j !== i))} aria-label="Smazat otázku">
                  <Trash2 aria-hidden />
                </button>
              )}
            </div>
            <div className={styles.options}>
              {q.options.map((opt, o) => (
                <label key={o} className={`${styles.option} ${q.correct === o ? styles.correct : ""}`}>
                  <input type="radio" name={`correct-${i}`} checked={q.correct === o} onChange={() => update(i, { correct: o })} aria-label="Správná odpověď" />
                  <input className={styles.input} value={opt} onChange={(e) => setOption(i, o, e.target.value)} placeholder={`Možnost ${String.fromCharCode(65 + o)}`} />
                  {q.options.length > 2 && (
                    <button type="button" className={styles.icon} onClick={() => removeOption(i, o)} aria-label="Smazat možnost">
                      <Trash2 aria-hidden />
                    </button>
                  )}
                </label>
              ))}
            </div>
            <p className={styles.hint}>Kolečkem označ správnou odpověď.</p>
            {q.options.length < 5 && (
              <div className={styles.tools} style={{ paddingLeft: "2.2rem" }}>
                <Button size="sm" variant="ghost" icon={<Plus aria-hidden />} onClick={() => update(i, { options: [...q.options, ""] })}>
                  Možnost
                </Button>
              </div>
            )}
          </fieldset>
        ))}
      </div>

      <div className={styles.tools}>
        <Button icon={<Plus aria-hidden />} onClick={() => setQuestions((qs) => [...qs, blank()])} disabled={questions.length >= 15}>
          Další otázka
        </Button>
      </div>
      <Checkbox name="open" label="Rovnou otevřít žákům" defaultChecked />
    </ActionForm>
  );
}
