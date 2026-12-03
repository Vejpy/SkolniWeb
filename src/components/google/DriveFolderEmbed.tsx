import { ExternalLink } from "lucide-react";
import { driveFolderEmbedUrl, driveFolderUrl } from "@/lib/google/drive";
import { publicEnv } from "@/lib/public-env";
import { GoogleMark } from "./GoogleMark";
import styles from "./GoogleCalendarEmbed.module.css";

/** Sdílená složka třídy na Google Disku. Když není nastavená, nevykreslí nic. */
export function DriveFolderEmbed({ height = 360 }: { height?: number }) {
  const id = publicEnv.googleDriveFolderId;
  if (!id) return null;
  return (
    <div className={styles.wrap}>
      <iframe className={styles.frame} style={{ height }} src={driveFolderEmbedUrl(id)} title="Složka třídy na Google Disku" loading="lazy" />
      <div className={styles.bar}>
        <span className={styles.g}>
          <GoogleMark /> Google Disk – složka třídy
        </span>
        <a href={driveFolderUrl(id)} target="_blank" rel="noopener noreferrer">
          Otevřít na Disku <ExternalLink size={13} aria-hidden />
        </a>
      </div>
    </div>
  );
}
