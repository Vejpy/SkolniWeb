import { ButtonLink } from "@/components/ui/Button";
import { StickyNote } from "@/components/ui/StickyNote";

export default function NotFound() {
  return (
    <main style={{ minHeight: "100dvh", display: "grid", placeItems: "center", padding: "2rem" }}>
      <div style={{ display: "grid", gap: "1.5rem", justifyItems: "center", maxWidth: 360 }}>
        <StickyNote>Tahle stránka se asi ztratila jako domácí úkol v batohu.</StickyNote>
        <ButtonLink href="/" variant="primary">
          Zpět na úvod
        </ButtonLink>
      </div>
    </main>
  );
}
