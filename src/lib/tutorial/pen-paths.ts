import type { Box, PenCanvas as Canvas, PenMark, TutorialMarker } from "@/types/tutorial";

/**
 * Geometrie „červené propisky" – ručně působící kroužky, šipky a podtržení.
 * Vše v pixelech plátna (šířka × výška screenshotu). Náhoda je deterministická
 * (podle id kroku), takže se tahy při každém vykreslení neliší.
 */

type Pt = { x: number; y: number };

/** Malý deterministický generátor (mulberry32) inicializovaný z řetězce. */
export function rng(seed: string) {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

function toPx(b: Box, c: Canvas) {
  return { x: (b.x / 100) * c.width, y: (b.y / 100) * c.height, w: (b.w / 100) * c.width, h: (b.h / 100) * c.height };
}

/** Plynulá křivka přes body (Catmull-Rom → kubické Bézierovy křivky). */
function smooth(points: Pt[]): string {
  if (points.length < 2) return "";
  let d = `M${points[0].x.toFixed(1)},${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
    d += ` C${c1.x.toFixed(1)},${c1.y.toFixed(1)} ${c2.x.toFixed(1)},${c2.y.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)}`;
  }
  return d;
}

/** Zakroužkování: elipsa s přetažením konce (jako když učitel kreslí rychle). */
function ellipse(b: ReturnType<typeof toPx>, c: Canvas, r: () => number): string {
  const cx = b.x + b.w / 2;
  const cy = b.y + b.h / 2;
  const rx = Math.min(b.w / 2 + 26, cx - 6, c.width - cx - 6);
  const ry = Math.min(b.h / 2 + 20, cy - 6, c.height - cy - 6);
  const start = -Math.PI * (0.55 + r() * 0.2);
  const turns = 1.1;
  const steps = 28;
  const pts: Pt[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = start + (i / steps) * Math.PI * 2 * turns;
    const wobble = 1 + (r() - 0.5) * 0.05;
    const drift = (i / steps) * 6; // konec trochu „ujede"
    pts.push({ x: cx + Math.cos(t) * rx * wobble + drift, y: cy + Math.sin(t) * ry * wobble - drift * 0.4 });
  }
  return smooth(pts);
}

/** Pro velké nebo hodně široké bloky: ručně tažený zaoblený obdélník. */
function sketchRect(b: ReturnType<typeof toPx>, c: Canvas, r: () => number): string {
  const pad = 10;
  const x1 = clamp(b.x - pad, 5, c.width - 5);
  const y1 = clamp(b.y - pad, 5, c.height - 5);
  const x2 = clamp(b.x + b.w + pad, 5, c.width - 5);
  const y2 = clamp(b.y + b.h + pad, 5, c.height - 5);
  const j = () => (r() - 0.5) * 6;
  const k = 18; // zaoblení rohů
  const pts: Pt[] = [
    { x: x1 + k + 10, y: y1 + j() - 3 },
    { x: (x1 + x2) / 2, y: y1 + j() },
    { x: x2 - k, y: y1 + j() },
    { x: x2 + j() * 0.3, y: y1 + k },
    { x: x2 + j(), y: (y1 + y2) / 2 },
    { x: x2 + j() * 0.3, y: y2 - k },
    { x: x2 - k, y: y2 + j() },
    { x: (x1 + x2) / 2, y: y2 + j() },
    { x: x1 + k, y: y2 + j() },
    { x: x1 + j() * 0.3, y: y2 - k },
    { x: x1 + j(), y: (y1 + y2) / 2 },
    { x: x1 + j() * 0.3, y: y1 + k },
    { x: x1 + k + 30, y: y1 + 4 + j() },
  ];
  return smooth(pts);
}

/** Vlnité podtržení pod blokem. */
function underline(b: ReturnType<typeof toPx>, c: Canvas, r: () => number): string {
  const y = clamp(b.y + b.h + 12, 10, c.height - 8);
  const x1 = b.x + b.w * 0.03;
  const x2 = b.x + b.w * 0.97;
  const n = Math.max(6, Math.round((x2 - x1) / 70));
  const pts: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const x = x1 + ((x2 - x1) * i) / n;
    pts.push({ x, y: y + (i % 2 ? 5 : -3) + (r() - 0.5) * 3 - (i / n) * 4 });
  }
  return smooth(pts);
}

/** Kde bude poznámka a odkud vede šipka. */
function notePoint(b: ReturnType<typeof toPx>, c: Canvas, pos: NonNullable<TutorialMarker["notePosition"]>, gap: number) {
  const cx = b.x + b.w / 2;
  const cy = b.y + b.h / 2;
  let p: Pt;
  let anchor: "start" | "middle" | "end" = "middle";
  switch (pos) {
    case "corner":
      // na horní hranu rámečku vpravo – jako když učitel připíše poznámku k okraji
      return {
        p: { x: clamp(b.x + b.w - 16, 120, c.width - 20), y: b.y < 48 ? b.y + 34 : b.y - 16 },
        anchor: "end" as const,
      };
    case "left":
      p = { x: b.x - gap, y: cy };
      anchor = "end";
      break;
    case "right":
      p = { x: b.x + b.w + gap, y: cy };
      anchor = "start";
      break;
    case "top":
      p = { x: cx, y: b.y - gap };
      break;
    default:
      p = { x: cx, y: b.y + b.h + gap };
  }
  // Když by poznámka vypadla z plátna, otočíme ji na druhou stranu.
  if (pos === "bottom" && p.y > c.height - 30) p = { x: cx, y: b.y - gap };
  if (pos === "top" && p.y < 40) p = { x: cx, y: b.y + b.h + gap };
  if (pos === "left" && p.x < 160) return notePoint(b, c, "right", gap);
  if (pos === "right" && p.x > c.width - 160) return notePoint(b, c, "left", gap);
  return { p: { x: clamp(p.x, 20, c.width - 20), y: clamp(p.y, 34, c.height - 16) }, anchor };
}

/** Šipka z místa poznámky k nejbližšímu okraji bloku, s mírným obloukem a hrotem. */
function arrow(b: ReturnType<typeof toPx>, from: Pt, r: () => number): string[] {
  const to: Pt = {
    x: clamp(from.x, b.x + 12, b.x + b.w - 12),
    y: clamp(from.y, b.y + 8, b.y + b.h - 8),
  };
  // Hrot se zastaví kousek před blokem.
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy) || 1;
  const end = { x: to.x - (dx / len) * 10, y: to.y - (dy / len) * 10 };
  const start = { x: from.x + (dx / len) * 14, y: from.y + (dy / len) * 14 };
  const bend = (r() > 0.5 ? 1 : -1) * Math.min(60, len * 0.22);
  const ctrl = { x: (start.x + end.x) / 2 - (dy / len) * bend, y: (start.y + end.y) / 2 + (dx / len) * bend };
  // Směr na konci křivky (tečna) pro hrot.
  const tx = end.x - ctrl.x;
  const ty = end.y - ctrl.y;
  const tl = Math.hypot(tx, ty) || 1;
  const ux = tx / tl;
  const uy = ty / tl;
  const head = 16;
  const a = 0.5;
  const h1 = { x: end.x - head * (ux * Math.cos(a) - uy * Math.sin(a)), y: end.y - head * (uy * Math.cos(a) + ux * Math.sin(a)) };
  const h2 = { x: end.x - head * (ux * Math.cos(-a) - uy * Math.sin(-a)), y: end.y - head * (uy * Math.cos(-a) + ux * Math.sin(-a)) };
  return [
    `M${start.x.toFixed(1)},${start.y.toFixed(1)} Q${ctrl.x.toFixed(1)},${ctrl.y.toFixed(1)} ${end.x.toFixed(1)},${end.y.toFixed(1)}`,
    `M${h1.x.toFixed(1)},${h1.y.toFixed(1)} L${end.x.toFixed(1)},${end.y.toFixed(1)} L${h2.x.toFixed(1)},${h2.y.toFixed(1)}`,
  ];
}

export function buildPenMarks(stepId: string, markers: TutorialMarker[], boxes: Record<string, Box>, canvas: Canvas): PenMark[] {
  const r = rng(stepId);
  const marks: PenMark[] = [];
  for (const m of markers) {
    const box = boxes[m.target];
    if (!box) continue;
    const b = toPx(box, canvas);
    const pos = m.notePosition ?? "bottom";
    const rotate = Math.round((r() - 0.5) * 6);

    if (m.shape === "arrow") {
      const { p, anchor } = notePoint(b, canvas, pos, pos === "left" || pos === "right" ? 150 : 110);
      // šipka začíná u textu poznámky
      const from = { x: p.x, y: pos === "bottom" ? p.y - 30 : pos === "top" ? p.y + 10 : p.y - 8 };
      marks.push({ key: m.target, shape: "arrow", paths: arrow(b, from, r), note: m.note ? { text: m.note, x: p.x, y: p.y, anchor, rotate } : undefined });
      continue;
    }

    if (m.shape === "underline") {
      const { p, anchor } = notePoint(b, canvas, pos, pos === "bottom" ? 52 : 40);
      marks.push({ key: m.target, shape: "underline", paths: [underline(b, canvas, r)], note: m.note ? { text: m.note, x: p.x, y: p.y, anchor, rotate } : undefined });
      continue;
    }

    const big = b.w > 520 || b.h > 360;
    const path = big ? sketchRect(b, canvas, r) : ellipse(b, canvas, r);
    const { p, anchor } = notePoint(b, canvas, pos, pos === "left" || pos === "right" ? 46 : big ? 44 : 56);
    marks.push({ key: m.target, shape: "circle", paths: [path], note: m.note ? { text: m.note, x: p.x, y: p.y, anchor, rotate } : undefined });
  }
  return marks;
}
