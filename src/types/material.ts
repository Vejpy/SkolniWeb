export type MaterialKind = "pracovni-list" | "prezentace" | "dokument" | "video" | "odkaz";

export interface Material {
  id: number;
  title: string;
  kind: MaterialKind;
  url: string;
  note: string;
  lessonId: number | null;
  lessonTopic: string | null;
  createdAt: Date;
}

export const MATERIAL_KIND_LABELS: Record<MaterialKind, string> = {
  "pracovni-list": "Pracovní list",
  prezentace: "Prezentace",
  dokument: "Dokument",
  video: "Video",
  odkaz: "Odkaz",
};

/** Odkud odkaz pochází – podle toho volíme náhled. */
export type LinkSource = "drive" | "docs" | "slides" | "sheets" | "forms" | "youtube" | "web";

export interface ResolvedLink {
  source: LinkSource;
  /** URL pro <iframe> náhled, pokud ho služba podporuje. */
  embedUrl: string | null;
  openUrl: string;
}
