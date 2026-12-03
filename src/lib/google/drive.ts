import type { ResolvedLink } from "@/types/material";

/**
 * Rozpozná odkaz z Google Disku / Dokumentů / Prezentací / Tabulek / Formulářů / YouTube
 * a vrátí URL vhodnou pro náhled v <iframe>.
 */
export function resolveLink(raw: string): ResolvedLink {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return { source: "web", embedUrl: null, openUrl: raw };
  }
  const host = url.hostname.replace(/^www\./, "");
  const path = url.pathname;

  if (host === "drive.google.com") {
    const id = path.match(/\/file\/d\/([^/]+)/)?.[1] ?? url.searchParams.get("id");
    if (path.includes("/drive/folders/")) {
      const folderId = path.split("/drive/folders/")[1]?.split("/")[0];
      return { source: "drive", embedUrl: folderId ? driveFolderEmbedUrl(folderId) : null, openUrl: raw };
    }
    return { source: "drive", embedUrl: id ? `https://drive.google.com/file/d/${id}/preview` : null, openUrl: raw };
  }

  if (host === "docs.google.com") {
    const m = path.match(/^\/(document|presentation|spreadsheets|forms)\/d\/(e\/)?([^/]+)/);
    if (m) {
      const [, type, published, id] = m;
      const base = `https://docs.google.com/${type}/d/${published ?? ""}${id}`;
      const source = ({ document: "docs", presentation: "slides", spreadsheets: "sheets", forms: "forms" } as const)[
        type as "document" | "presentation" | "spreadsheets" | "forms"
      ];
      const embedUrl =
        type === "presentation" ? `${base}/embed?start=false&loop=false` :
        type === "forms" ? `${base}/viewform?embedded=true` :
        `${base}/preview`;
      return { source, embedUrl, openUrl: raw };
    }
  }

  if (host === "youtube.com" || host === "m.youtube.com" || host === "youtu.be") {
    const id = host === "youtu.be" ? path.slice(1) : url.searchParams.get("v") ?? path.match(/\/(embed|shorts)\/([^/]+)/)?.[2];
    return { source: "youtube", embedUrl: id ? `https://www.youtube-nocookie.com/embed/${id}` : null, openUrl: raw };
  }

  return { source: "web", embedUrl: null, openUrl: raw };
}

export function driveFolderEmbedUrl(folderId: string, view: "grid" | "list" = "grid"): string {
  return `https://drive.google.com/embeddedfolderview?id=${encodeURIComponent(folderId)}#${view}`;
}

export function driveFolderUrl(folderId: string): string {
  return `https://drive.google.com/drive/folders/${encodeURIComponent(folderId)}`;
}

export const SOURCE_LABELS: Record<ResolvedLink["source"], string> = {
  drive: "Google Disk",
  docs: "Google Dokumenty",
  slides: "Google Prezentace",
  sheets: "Google Tabulky",
  forms: "Google Formuláře",
  youtube: "YouTube",
  web: "Web",
};
