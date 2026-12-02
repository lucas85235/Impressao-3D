"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

/** Copia um texto (legenda, interesses, resposta) para colar no Instagram/WhatsApp. */
export function CopyButton({ text, label = "Copiar" }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <Button
      variant="secondary"
      size="sm"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          toast.success("Copiado! É só colar.");
          setTimeout(() => setCopied(false), 2000);
        } catch {
          toast.error("Não deu para copiar. Selecione o texto e copie manualmente.");
        }
      }}
    >
      {copied ? <Check /> : <Copy />} {copied ? "Copiado" : label}
    </Button>
  );
}
