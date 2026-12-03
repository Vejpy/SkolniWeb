"use client";

import { Button } from "@/components/ui/Button";
import { StickyNote } from "@/components/ui/StickyNote";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main style={{ minHeight: "60dvh", display: "grid", placeItems: "center", padding: "2rem" }}>
      <div style={{ display: "grid", gap: "1.5rem", justifyItems: "center", maxWidth: 380 }}>
        <StickyNote>Něco se pokazilo. Zkus to prosím znovu – a kdyby to nešlo, dej vědět.</StickyNote>
        <Button variant="primary" onClick={reset}>
          Zkusit znovu
        </Button>
      </div>
    </main>
  );
}
