import "server-only";
import geometryJson from "@/content/tutorial-geometry.json";
import { TUTORIAL_STEPS } from "@/content/tutorial";
import type { TutorialGeometry, TutorialSlide } from "@/types/tutorial";
import { buildPenMarks } from "./pen-paths";

const geometry = geometryJson as TutorialGeometry;
const FALLBACK = { width: 1360, height: 850 };

/**
 * Spojí texty kroků s vygenerovanými screenshoty a dopočítá tahy propiskou.
 * Běží jen na serveru (při buildu) – do prohlížeče jdou hotové SVG cesty.
 */
export function getTutorialSlides(): TutorialSlide[] {
  return TUTORIAL_STEPS.map((step) => {
    const g = geometry[step.id];
    const canvas = g ? { width: g.width, height: g.height } : FALLBACK;
    return {
      step,
      image: g?.image ?? null,
      canvas,
      marks: g ? buildPenMarks(step.id, step.markers, g.boxes, canvas) : [],
    };
  });
}
