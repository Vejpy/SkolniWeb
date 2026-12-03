/** Typ značky, kterou „červená propiska" nakreslí přes screenshot. */
export type MarkerShape = "circle" | "arrow" | "underline";

/** Obdélník v procentech šířky/výšky screenshotu (0–100). */
export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface TutorialMarker {
  /** Odkaz na `data-tour` atribut v UI – podle něj skript dopočítá pozici. */
  target: string;
  shape: MarkerShape;
  /** Krátká ručně psaná poznámka u značky. */
  note?: string;
  /** Kam umístit poznámku vůči značce („corner" = na pravý horní roh rámečku). */
  notePosition?: "top" | "bottom" | "left" | "right" | "corner";
}

export interface TutorialStep {
  id: string;
  chapter: string;
  title: string;
  body: string;
  /** Cesta, ze které se pořizuje screenshot. */
  path: string;
  /** Kdo musí být přihlášený. */
  as: "teacher" | "student" | "guest";
  markers: TutorialMarker[];
  /** Volitelný tip pod textem. */
  tip?: string;
}

/** Vygenerované pozice značek (z `scripts/tutorial-shots.ts`). */
export type TutorialGeometry = Record<string, { image: string; width: number; height: number; boxes: Record<string, Box> }>;

/** Plátno, na které se kreslí (rozměry screenshotu v CSS pixelech). */
export interface PenCanvas {
  width: number;
  height: number;
}

/** Hotový tah „propiskou" – SVG cesty + volitelná ručně psaná poznámka. */
export interface PenMark {
  key: string;
  shape: MarkerShape;
  paths: string[];
  note?: { text: string; x: number; y: number; anchor: "start" | "middle" | "end"; rotate: number };
}

/** Jeden snímek návodu připravený na serveru – klient už jen přepíná. */
export interface TutorialSlide {
  step: TutorialStep;
  image: string | null;
  canvas: PenCanvas;
  marks: PenMark[];
}
