"use client";

import { useRef, useState, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";
import { controlClass } from "./field";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "defaultValue" | "onChange" | "type" | "min" | "max"> & {
  value: number;
  onValueChange: (value: number) => void;
  min?: number;
  max?: number;
  /** Casas decimais aceitas (0 = inteiro). Aceita vírgula ou ponto. */
  decimals?: number;
  /** Unidade mostrada dentro do campo, à direita (ex.: "g", "%", "W"). */
  suffix?: string;
};

function format(value: number, decimals: number): string {
  if (!Number.isFinite(value)) return "";
  const rounded = decimals > 0 ? Number(value.toFixed(decimals)) : Math.round(value);
  return String(rounded).replace(".", ",");
}

/** Mantém só dígitos e, se houver casas decimais, uma vírgula; limita os tamanhos. */
function sanitize(raw: string, decimals: number, maxIntDigits: number): string {
  const clean = raw.replace(/[^\d.,]/g, "");
  const sep = decimals > 0 ? clean.search(/[.,]/) : -1;
  if (sep === -1) return clean.replace(/[.,]/g, "").slice(0, maxIntDigits);
  const int = clean.slice(0, sep).slice(0, maxIntDigits);
  const frac = clean.slice(sep + 1).replace(/[.,]/g, "").slice(0, decimals);
  return `${int},${frac}`;
}

/**
 * Campo numérico (quantidade, gramas, %, watts…).
 * - Pode ficar vazio enquanto se digita; ao sair vazio (ou abaixo do mínimo) volta ao último valor válido.
 * - Ao tocar/clicar, seleciona o número: o primeiro dígito digitado já substitui (bom no celular).
 */
export function NumberInput({
  value,
  onValueChange,
  min = 0,
  max = Number.MAX_SAFE_INTEGER,
  decimals = 0,
  suffix,
  className,
  onFocus,
  onBlur,
  onMouseDown,
  onMouseUp,
  onClick,
  ...props
}: Props) {
  // null = mostra o valor recebido; texto = o que está sendo digitado agora.
  const [draft, setDraft] = useState<string | null>(null);
  const focusingByPointer = useRef(false);
  const maxIntDigits = String(Math.trunc(max)).length;

  const input = (
    <input
      {...props}
      type="text"
      inputMode={decimals > 0 ? "decimal" : "numeric"}
      autoComplete="off"
      className={cn(controlClass, "h-10 tabular-nums", suffix && "pr-11", className)}
      value={draft ?? format(value, decimals)}
      onChange={(e) => {
        const text = sanitize(e.target.value, decimals, maxIntDigits);
        setDraft(text);
        const n = Number(text.replace(",", "."));
        if (/\d/.test(text) && Number.isFinite(n) && n >= min) onValueChange(Math.min(n, max));
      }}
      onMouseDown={(e) => {
        focusingByPointer.current = document.activeElement !== e.currentTarget;
        onMouseDown?.(e);
      }}
      onFocus={(e) => {
        const el = e.currentTarget;
        const initial = el.value;
        el.select();
        // Alguns navegadores (iOS) reposicionam o cursor logo após o foco: seleciona de novo no próximo
        // quadro, se nada foi digitado ainda.
        requestAnimationFrame(() => {
          if (document.activeElement === el && el.value === initial) el.select();
        });
        onFocus?.(e);
      }}
      onMouseUp={(e) => {
        // Ao soltar o dedo/mouse o navegador põe o cursor no ponto tocado: seleciona tudo de novo.
        if (focusingByPointer.current) {
          e.preventDefault();
          e.currentTarget.select();
        }
        onMouseUp?.(e);
      }}
      onClick={(e) => {
        // Último evento do toque (no celular o cursor ainda pode ter mudado depois do mouseup).
        if (focusingByPointer.current) e.currentTarget.select();
        focusingByPointer.current = false;
        onClick?.(e);
      }}
      onBlur={(e) => {
        setDraft(null);
        onBlur?.(e);
      }}
    />
  );

  if (!suffix) return input;
  return (
    <div className="relative">
      {input}
      <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-sm text-muted">{suffix}</span>
    </div>
  );
}

/** Atalho para números inteiros. */
export function IntegerInput(props: Omit<Props, "decimals">) {
  return <NumberInput {...props} decimals={0} />;
}
