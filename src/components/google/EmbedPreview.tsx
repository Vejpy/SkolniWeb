"use client";

import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import styles from "./EmbedPreview.module.css";

/**
 * Náhled dokumentu z Google Disku / Prezentací / YouTube.
 * Iframe se načte až na kliknutí – stránka se seznamem materiálů zůstane rychlá.
 */
export function EmbedPreview({ src, title }: { src: string; title: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <Button size="sm" variant="ghost" className={styles.toggle} onClick={() => setOpen((o) => !o)} icon={open ? <EyeOff aria-hidden /> : <Eye aria-hidden />} aria-expanded={open}>
        {open ? "Skrýt náhled" : "Náhled"}
      </Button>
      {open && <iframe className={styles.frame} src={src} title={title} allow="autoplay; encrypted-media" allowFullScreen />}
    </div>
  );
}
