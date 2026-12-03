"use client";

import { Check } from "lucide-react";
import { useState, useTransition } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { submitQuiz } from "@/lib/actions/quizzes";
import type { QuizForStudent, QuizResult } from "@/types/quiz";
import styles from "./QuizPlayer.module.css";

const letter = (i: number) => String.fromCharCode(65 + i);

/** Vyplnění bleskovky žákem. Hodnocení proběhne na serveru, klient zná správné odpovědi až po odevzdání. */
export function QuizPlayer({ quiz, initialResult }: { quiz: QuizForStudent; initialResult?: QuizResult | null }) {
  const [answers, setAnswers] = useState<number[]>(() => quiz.questions.map(() => -1));
  const [result, setResult] = useState<QuizResult | null>(initialResult ?? null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const answered = answers.filter((a) => a >= 0).length;

  if (result) return <QuizReview result={result} />;

  return (
    <div className={styles.player} data-tour="quiz-player">
      <div className={styles.progress} aria-hidden>
        <span style={{ width: `${(answered / quiz.questions.length) * 100}%` }} />
      </div>
      {quiz.questions.map((q, i) => (
        <section key={i} className={styles.q} aria-labelledby={`q-${i}`}>
          <p id={`q-${i}`} className={styles.prompt}>
            {i + 1}. {q.prompt}
          </p>
          <div className={styles.opts} role="radiogroup" aria-labelledby={`q-${i}`}>
            {q.options.map((opt, o) => (
              <button
                key={o}
                type="button"
                role="radio"
                aria-checked={answers[i] === o}
                className={`${styles.opt} ${answers[i] === o ? styles.chosen : ""}`}
                onClick={() => setAnswers((a) => a.map((v, j) => (j === i ? o : v)))}
              >
                <span className={styles.letter}>{letter(o)}</span>
                {opt}
              </button>
            ))}
          </div>
        </section>
      ))}
      {error && <p className={styles.error}>{error}</p>}
      <div className="row">
        <Button
          variant="primary"
          icon={<Check aria-hidden />}
          disabled={pending || answered < quiz.questions.length}
          onClick={() =>
            startTransition(async () => {
              const res = await submitQuiz(quiz.id, answers);
              if ("error" in res) setError(res.error);
              else setResult(res);
            })
          }
        >
          {pending ? "Odesílám…" : "Odevzdat"}
        </Button>
        <span className="muted small">
          {answered} z {quiz.questions.length} zodpovězeno
        </span>
      </div>
    </div>
  );
}

export function QuizReview({ result }: { result: QuizResult }) {
  return (
    <div className={styles.player}>
      <p className={styles.score}>
        {result.score} / {result.total} {result.score === result.total ? "– paráda!" : result.score >= result.total / 2 ? "– dobrý" : "– ještě to procvič"}
      </p>
      {result.review.map((r, i) => (
        <section key={i} className={styles.q}>
          <p className={styles.prompt}>
            {i + 1}. {r.prompt}
          </p>
          <div className={styles.opts}>
            {r.options.map((opt, o) => (
              <div key={o} className={`${styles.opt} ${o === r.correct ? styles.right : o === r.chosen ? styles.wrong : ""}`}>
                <span className={styles.letter}>{letter(o)}</span>
                {opt}
                {o === r.correct && <b style={{ marginLeft: "auto" }}>správně</b>}
                {o === r.chosen && o !== r.correct && <span style={{ marginLeft: "auto" }}>tvoje odpověď</span>}
              </div>
            ))}
          </div>
        </section>
      ))}
      <div>
        <ButtonLink href="/zak/kvizy">Zpět na bleskovky</ButtonLink>
      </div>
    </div>
  );
}
