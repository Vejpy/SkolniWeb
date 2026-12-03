import { ClipboardList, ExternalLink, FileText, Link2, Presentation, Trash2, Video } from "lucide-react";
import { ConfirmButton } from "@/components/form/ConfirmButton";
import { EmbedPreview } from "@/components/google/EmbedPreview";
import { GoogleMark } from "@/components/google/GoogleMark";
import { Badge } from "@/components/ui/Badge";
import { deleteMaterial } from "@/lib/actions/materials";
import { resolveLink, SOURCE_LABELS } from "@/lib/google/drive";
import { MATERIAL_KIND_LABELS, type Material, type MaterialKind } from "@/types/material";
import styles from "./MaterialCard.module.css";

const ICONS: Record<MaterialKind, typeof FileText> = {
  "pracovni-list": ClipboardList,
  prezentace: Presentation,
  dokument: FileText,
  video: Video,
  odkaz: Link2,
};

export function MaterialCard({ material, editable }: { material: Material; editable?: boolean }) {
  const link = resolveLink(material.url);
  const Icon = ICONS[material.kind];
  const isGoogle = link.source !== "web" && link.source !== "youtube";
  return (
    <article className={styles.card}>
      <div className={styles.top}>
        <span className={styles.icon}>
          <Icon aria-hidden />
        </span>
        <div>
          <h3 className={styles.title}>{material.title}</h3>
          <div className={styles.meta}>
            <Badge tone="green">{MATERIAL_KIND_LABELS[material.kind]}</Badge>
            <span className="row" style={{ gap: "0.25rem" }}>
              {isGoogle && <GoogleMark size={12} />} {SOURCE_LABELS[link.source]}
            </span>
            {material.lessonTopic && <span>· {material.lessonTopic}</span>}
          </div>
        </div>
      </div>
      {material.note && <p className={styles.note}>{material.note}</p>}
      <div className={styles.actions}>
        <a href={link.openUrl} target="_blank" rel="noopener noreferrer" className={styles.open}>
          Otevřít <ExternalLink size={13} aria-hidden />
        </a>
        {editable && (
          <ConfirmButton action={deleteMaterial.bind(null, material.id)} confirm={`Smazat „${material.title}"?`} icon={<Trash2 aria-hidden />} title="Smazat">
            <span className="visually-hidden">Smazat</span>
          </ConfirmButton>
        )}
      </div>
      {link.embedUrl && <EmbedPreview src={link.embedUrl} title={material.title} />}
    </article>
  );
}
