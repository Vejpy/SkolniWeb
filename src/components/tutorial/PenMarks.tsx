import type { CSSProperties } from "react";
import type { PenCanvas, PenMark } from "@/types/tutorial";
import styles from "./PenMarks.module.css";

interface PenMarksProps {
  canvas: PenCanvas;
  marks: PenMark[];
}

/** Pořadí tahu v rámci celého snímku → zpoždění animace. */
function startIndexes(marks: PenMark[]) {
  return marks.reduce<number[]>((acc, _mark, i) => [...acc, i === 0 ? 0 : acc[i - 1] + marks[i - 1].paths.length], []);
}

const delay = (n: number) => ({ "--delay": `${0.15 + n * 0.35}s` }) as CSSProperties;

/**
 * Červená propiska přes screenshot. Čistě prezentační SVG – cesty dopočítal server,
 * tady se jen vykreslí a postupně „dopíšou" (CSS animace, vypnutá při reduced motion).
 */
export function PenMarks({ canvas, marks }: PenMarksProps) {
  const starts = startIndexes(marks);
  return (
    <svg className={styles.overlay} viewBox={`0 0 ${canvas.width} ${canvas.height}`} preserveAspectRatio="none" aria-hidden>
      {marks.map((mark, m) => (
        <g key={mark.key} className={styles.mark}>
          {mark.paths.map((d, i) => (
            <path
              key={i}
              d={d}
              pathLength={1}
              className={`${styles.stroke} ${mark.shape === "arrow" && i > 0 ? styles.head : ""}`}
              style={delay(starts[m] + i)}
            />
          ))}
          {mark.note && (
            <text
              x={mark.note.x}
              y={mark.note.y}
              textAnchor={mark.note.anchor}
              transform={`rotate(${mark.note.rotate} ${mark.note.x} ${mark.note.y})`}
              className={styles.note}
              style={delay(starts[m] + mark.paths.length - 0.2)}
            >
              {mark.note.text}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}
