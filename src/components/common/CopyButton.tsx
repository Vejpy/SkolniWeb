"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";

/** Zkopíruje text do schránky (kód žáka, text pro rodiče…). */
export function CopyButton({ text, label = "Kopírovat", copiedLabel = "Zkopírováno", ...rest }: { text: string; label?: string; copiedLabel?: string; "data-tour"?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <Button
      size="sm"
      variant="ghost"
      icon={copied ? <Check aria-hidden /> : <Copy aria-hidden />}
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1600);
      }}
      {...rest}
    >
      {copied ? copiedLabel : label}
    </Button>
  );
}
