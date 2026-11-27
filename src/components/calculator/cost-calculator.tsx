"use client";

import { CircleExclamationPoint, PackagePlus, Plus, Save, Settings2, Trash } from "lucide-react";
import { useRouter } from "next/navigation";
import { useId, useRef, useState, useTransition, type ReactNode } from "react";
import { toast } from "sonner";
import { RankedBars } from "@/components/charts/ranked-bars";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Field, FormError, Input, Select } from "@/components/ui/field";
import { Modal } from "@/components/ui/modal";
import { MoneyInput } from "@/components/ui/money-input";
import { IntegerInput, NumberInput } from "@/components/ui/number-input";
import { KeyValue } from "@/components/ui/page";
import { Chip } from "@/components/ui/status";
import {
  computePrintCost,
  machineCentsPerHour,
  priceOutcome,
  roundUpToNinety,
  suggestPrice,
} from "@/lib/domain/print-cost";
import { formatBRL, formatPercent } from "@/lib/money";
import type { CalculatorDefaults } from "@/lib/settings-defaults";
import { cn } from "@/lib/utils";
import { saveCalculationToProductAction } from "@/server/actions/catalog";
import { saveCalculatorDefaultsAction } from "@/server/actions/settings";

export type CalculatorProduct = {
  id: number;
  name: string;
  priceCents: number;
  filamentGrams: number | null;
  printMinutes: number | null;
};

type FilamentRow = { key: string; label: string; pricePerKgCents: number; grams: number };

const grams = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });

function formatMinutes(total: number): string {
  const min = Math.round(total);
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h ? `${h}h${m ? ` ${m}min` : ""}` : `${m}min`;
}

export function CostCalculator({
  defaults,
  products,
  product,
}: {
  defaults: CalculatorDefaults;
  products: { id: number; name: string }[];
  product: CalculatorProduct | null;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  // Ids estáveis entre servidor e navegador (um contador global daria ids diferentes e erro de hidratação).
  const baseId = useId();
  const nextRow = useRef(1);

  // ── Impressão (mesa inteira)
  const [filaments, setFilaments] = useState<FilamentRow[]>(() => [
    { key: "f0", label: "", pricePerKgCents: defaults.filamentPricePerKgCents, grams: product?.filamentGrams ?? 0 },
  ]);
  const [hours, setHours] = useState(product?.printMinutes ? Math.floor(product.printMinutes / 60) : 0);
  const [minutes, setMinutes] = useState(product?.printMinutes ? product.printMinutes % 60 : 0);
  const [pieces, setPieces] = useState(1);
  // ── Por peça
  const [laborMinutes, setLaborMinutes] = useState(0);
  const [laborRate, setLaborRate] = useState(defaults.laborCentsPerHour);
  const [extras, setExtras] = useState(0);
  // ── Impressora e energia
  const [energy, setEnergy] = useState(defaults.energyCentsPerKwh);
  const [watts, setWatts] = useState(defaults.printerWatts);
  const [printerPrice, setPrinterPrice] = useState(defaults.printerPriceCents);
  const [lifetime, setLifetime] = useState(defaults.printerLifetimeHours);
  const [failure, setFailure] = useState(defaults.failurePercent);
  const [machineOpen, setMachineOpen] = useState(false);
  // ── Venda
  const [margin, setMargin] = useState(defaults.marginPercent);
  const [feesPercent, setFeesPercent] = useState(defaults.feesPercent);
  const [fixedFee, setFixedFee] = useState(defaults.fixedFeeCents);
  const [price, setPrice] = useState(product?.priceCents ?? 0);
  const [saveOpen, setSaveOpen] = useState(false);

  const machineRate = machineCentsPerHour(printerPrice, lifetime);
  const cost = computePrintCost({
    filaments,
    printMinutes: hours * 60 + minutes,
    piecesPerPrint: pieces,
    printerWatts: watts,
    energyCentsPerKwh: energy,
    machineCentsPerHour: machineRate,
    failurePercent: failure,
    laborMinutesPerPiece: laborMinutes,
    laborCentsPerHour: laborRate,
    extrasCentsPerPiece: extras,
  });
  const fees = { feesPercent, fixedFeeCents: fixedFee };
  const suggested = suggestPrice(cost.unitCents, fees, margin);
  const finalPrice = price > 0 ? price : (suggested ?? 0);
  const outcome = priceOutcome(finalPrice, cost.unitCents, fees);
  const hasCost = cost.unitCents > 0;

  const breakdown = [
    { name: "Filamento", value: cost.filamentCents },
    { name: "Energia", value: cost.energyCents },
    { name: "Desgaste da impressora", value: cost.machineCents },
    { name: "Margem para falhas", value: cost.failureCents },
    { name: "Mão de obra", value: cost.laborCents },
    { name: "Extras", value: cost.extrasCents },
  ]
    .filter((item) => item.value > 0)
    .sort((a, b) => b.value - a.value);

  const calculation = {
    priceCents: finalPrice,
    costCents: cost.unitCents,
    filamentGrams: cost.gramsPerPiece > 0 ? Math.round(cost.gramsPerPiece) : null,
    printMinutes: cost.minutesPerPiece > 0 ? Math.round(cost.minutesPerPiece) : null,
  };

  function updateFilament(key: string, patch: Partial<FilamentRow>) {
    setFilaments((rows) => rows.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  }

  function saveDefaults() {
    startTransition(async () => {
      const result = await saveCalculatorDefaultsAction({
        filamentPricePerKgCents: filaments[0]?.pricePerKgCents ?? defaults.filamentPricePerKgCents,
        energyCentsPerKwh: energy,
        printerWatts: watts,
        printerPriceCents: printerPrice,
        printerLifetimeHours: lifetime,
        failurePercent: failure,
        laborCentsPerHour: laborRate,
        feesPercent,
        fixedFeeCents: fixedFee,
        marginPercent: margin,
      });
      if (!result.ok) toast.error(result.error);
      else toast.success("Valores padrão salvos", { description: "A calculadora vai abrir com eles daqui em diante." });
    });
  }

  function updateCurrentProduct() {
    if (!product) return;
    startTransition(async () => {
      const result = await saveCalculationToProductAction({ productId: product.id, name: product.name, ...calculation });
      if (!result.ok) return void toast.error(result.error);
      toast.success(`“${result.data.name}” atualizado`, {
        description: `Preço ${formatBRL(calculation.priceCents)} · custo ${formatBRL(calculation.costCents)}`,
        action: { label: "Ver produtos", onClick: () => router.push("/produtos") },
      });
    });
  }

  const details = [
    cost.gramsPerPiece > 0 ? `${grams.format(cost.gramsPerPiece)} g` : null,
    cost.minutesPerPiece > 0 ? formatMinutes(cost.minutesPerPiece) : null,
    pieces > 1 ? `${pieces} peças na mesa` : null,
  ].filter(Boolean);

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
      {/* ── Impressão ── */}
      <Card className="min-w-0">
        <CardHeader
          title="Impressão"
          description="Use os números do fatiador (Bambu Studio, Cura, PrusaSlicer…) da mesa inteira."
        />
        <CardContent className="space-y-4">
          <div className="space-y-3">
            {filaments.map((row, index) => (
              <div key={row.key} className="grid grid-cols-2 gap-3 sm:grid-cols-12 sm:items-end">
                <Field
                  label={index === 0 ? "Filamento" : `Filamento ${index + 1}`}
                  htmlFor={`${baseId}-fil-label-${row.key}`}
                  className="col-span-2 sm:col-span-5"
                >
                  <Input
                    id={`${baseId}-fil-label-${row.key}`}
                    value={row.label}
                    onChange={(e) => updateFilament(row.key, { label: e.target.value })}
                    placeholder="Ex.: PLA preto (opcional)"
                    maxLength={60}
                  />
                </Field>
                <Field label="Preço do kg" htmlFor={`${baseId}-fil-price-${row.key}`} className="sm:col-span-3">
                  <MoneyInput
                    id={`${baseId}-fil-price-${row.key}`}
                    value={row.pricePerKgCents}
                    onValueChange={(v) => updateFilament(row.key, { pricePerKgCents: v })}
                  />
                </Field>
                <Field label="Gramas" htmlFor={`${baseId}-fil-grams-${row.key}`} className="sm:col-span-3">
                  <NumberInput
                    id={`${baseId}-fil-grams-${row.key}`}
                    value={row.grams}
                    onValueChange={(v) => updateFilament(row.key, { grams: v })}
                    decimals={2}
                    max={100_000}
                    suffix="g"
                  />
                </Field>
                <div className="col-span-2 flex justify-end sm:col-span-1">
                  {filaments.length > 1 ? (
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Remover filamento ${index + 1}`}
                      onClick={() => setFilaments((rows) => rows.filter((r) => r.key !== row.key))}
                    >
                      <Trash />
                    </Button>
                  ) : null}
                </div>
              </div>
            ))}
            <Button
              variant="secondary"
              size="sm"
              onClick={() =>
                setFilaments((rows) => [
                  ...rows,
                  { key: `f${nextRow.current++}`, label: "", pricePerKgCents: defaults.filamentPricePerKgCents, grams: 0 },
                ])
              }
            >
              <Plus /> Outro filamento (multicor)
            </Button>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Field label="Tempo (horas)" htmlFor="calc-hours">
              <IntegerInput id="calc-hours" value={hours} onValueChange={setHours} max={10_000} suffix="h" />
            </Field>
            <Field label="Tempo (minutos)" htmlFor="calc-minutes">
              <IntegerInput id="calc-minutes" value={minutes} onValueChange={setMinutes} max={59} suffix="min" />
            </Field>
            <Field
              label="Peças na mesa"
              htmlFor="calc-pieces"
              className="col-span-2 sm:col-span-1"
              hint="Quantas peças saem dessa impressão."
            >
              <IntegerInput id="calc-pieces" value={pieces} onValueChange={setPieces} min={1} max={10_000} suffix="un." />
            </Field>
          </div>
        </CardContent>
      </Card>

      {/* ── Resultado (no celular vem logo depois da impressão; no computador fica fixo à direita) ── */}
      <div className="xl:sticky xl:top-6 xl:row-span-4 xl:self-start">
        <Card>
          <CardContent className="space-y-5">
            <div>
              <p className="text-sm text-ink-2">Custo por peça</p>
              <p className="mt-1 text-4xl font-semibold tracking-tight text-ink tabular-nums">{formatBRL(cost.unitCents)}</p>
              {details.length ? <p className="mt-1 text-xs text-ink-2">{details.join(" · ")}</p> : null}
            </div>

            {hasCost ? (
              <RankedBars series={2} items={breakdown} />
            ) : (
              <p className="rounded-xl bg-hover px-3 py-2.5 text-sm text-ink-2">
                Preencha as gramas e o tempo de impressão para ver o custo.
              </p>
            )}

            <div className="border-t border-line pt-3">
              <KeyValue
                label={`Preço sugerido (margem ${formatPercent(margin)})`}
                value={suggested == null || !hasCost ? "—" : formatBRL(suggested)}
              />
              {suggested == null ? (
                <p className="mt-1 text-xs text-critical-ink">Taxas + margem chegam a 100%: diminua uma das duas.</p>
              ) : hasCost && price !== roundUpToNinety(suggested) ? (
                <button
                  type="button"
                  onClick={() => setPrice(roundUpToNinety(suggested))}
                  className="text-sm font-medium text-accent-ink hover:underline"
                >
                  Usar {formatBRL(roundUpToNinety(suggested))} como preço
                </button>
              ) : null}
              {price > 0 ? <KeyValue label="Seu preço" value={formatBRL(price)} /> : null}
              {outcome.feesCents > 0 ? <KeyValue label="Taxas da venda" value={`− ${formatBRL(outcome.feesCents)}`} /> : null}
              {finalPrice > 0 ? (
                <KeyValue
                  label="Lucro por peça"
                  value={
                    <span className={cn(outcome.profitCents < 0 && "text-critical-ink")}>
                      {formatBRL(outcome.profitCents)}
                      {outcome.marginPercent != null ? (
                        <span className="ml-1.5 font-normal text-ink-2">{formatPercent(outcome.marginPercent)}</span>
                      ) : null}
                    </span>
                  }
                />
              ) : null}
              {finalPrice > 0 && outcome.profitCents < 0 ? (
                <Chip tone="critical" icon={CircleExclamationPoint} className="mt-2">
                  Esse preço dá prejuízo
                </Chip>
              ) : null}
            </div>

            {product ? (
              <Button className="w-full" onClick={updateCurrentProduct} disabled={pending || !hasCost || finalPrice <= 0}>
                <Save /> Atualizar “{product.name}”
              </Button>
            ) : (
              <Button className="w-full" onClick={() => setSaveOpen(true)} disabled={!hasCost || finalPrice <= 0}>
                <PackagePlus /> Salvar como produto
              </Button>
            )}
          </CardContent>
        </Card>
      </div>

      {/* ── Por peça ── */}
      <Card className="min-w-0">
        <CardHeader title="Acabamento e extras" description="Valores de cada peça." />
        <CardContent className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Field label="Seu tempo" htmlFor="calc-labor-min" hint="Tirar suporte, lixar, pintar, embalar.">
            <IntegerInput id="calc-labor-min" value={laborMinutes} onValueChange={setLaborMinutes} max={10_000} suffix="min" />
          </Field>
          <Field label="Valor da sua hora" htmlFor="calc-labor-rate">
            <MoneyInput id="calc-labor-rate" value={laborRate} onValueChange={setLaborRate} />
          </Field>
          <Field
            label="Extras"
            htmlFor="calc-extras"
            className="col-span-2 sm:col-span-1"
            hint="Embalagem, tinta, ímãs, argolas…"
          >
            <MoneyInput id="calc-extras" value={extras} onValueChange={setExtras} />
          </Field>
        </CardContent>
      </Card>

      {/* ── Venda ── */}
      <Card className="min-w-0">
        <CardHeader title="Venda" description="Margem que você quer e as taxas de onde vende." />
        <CardContent className="grid grid-cols-2 gap-3">
          <Field label="Margem de lucro" htmlFor="calc-margin" hint="Quanto do preço sobra para você.">
            <NumberInput id="calc-margin" value={margin} onValueChange={setMargin} decimals={1} max={95} suffix="%" />
          </Field>
          <Field label="Taxas sobre o preço" htmlFor="calc-fees" hint="Marketplace, cartão, imposto.">
            <NumberInput id="calc-fees" value={feesPercent} onValueChange={setFeesPercent} decimals={2} max={90} suffix="%" />
          </Field>
          <Field label="Taxa fixa por venda" htmlFor="calc-fixed-fee" hint="Tarifa por item, se houver.">
            <MoneyInput id="calc-fixed-fee" value={fixedFee} onValueChange={setFixedFee} />
          </Field>
          <Field
            label="Seu preço de venda"
            htmlFor="calc-price"
            hint={price > 0 ? "O lucro ao lado usa este preço." : "Vazio: usa o preço sugerido."}
          >
            <MoneyInput id="calc-price" value={price} onValueChange={setPrice} />
          </Field>
        </CardContent>
      </Card>

      {/* ── Impressora e energia ── */}
      <Card className="min-w-0">
        <CardHeader
          title="Impressora e energia"
          description={
            machineOpen
              ? "Ajuste uma vez para a sua impressora e salve como padrão."
              : `${watts} W · energia ${formatBRL(energy)}/kWh · desgaste ${formatBRL(machineRate)}/h · falhas ${formatPercent(failure)}`
          }
          action={
            <Button variant="ghost" size="sm" onClick={() => setMachineOpen((open) => !open)} aria-expanded={machineOpen}>
              <Settings2 /> {machineOpen ? "Ocultar" : "Ajustar"}
            </Button>
          }
        />
        {machineOpen ? (
          <CardContent className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Field label="Tarifa de energia (kWh)" htmlFor="calc-energy" hint="Conta de luz: total ÷ kWh.">
              <MoneyInput id="calc-energy" value={energy} onValueChange={setEnergy} />
            </Field>
            <Field label="Potência média" htmlFor="calc-watts" hint="Média imprimindo, não a da fonte.">
              <IntegerInput id="calc-watts" value={watts} onValueChange={setWatts} max={5_000} suffix="W" />
            </Field>
            <Field label="Margem para falhas" htmlFor="calc-failure" hint="Impressões que dão errado.">
              <NumberInput id="calc-failure" value={failure} onValueChange={setFailure} decimals={1} max={90} suffix="%" />
            </Field>
            <Field label="Preço da impressora" htmlFor="calc-printer-price">
              <MoneyInput id="calc-printer-price" value={printerPrice} onValueChange={setPrinterPrice} />
            </Field>
            <Field
              label="Vida útil"
              htmlFor="calc-lifetime"
              hint={`Desgaste: ${formatBRL(machineRate)} por hora.`}
            >
              <IntegerInput id="calc-lifetime" value={lifetime} onValueChange={setLifetime} min={1} max={1_000_000} suffix="h" />
            </Field>
          </CardContent>
        ) : (
          <div className="pb-5" />
        )}
      </Card>

      <div className="min-w-0 rounded-2xl border border-dashed border-line-strong px-5 py-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="max-w-md text-sm text-ink-2">
            Guarde o preço do filamento, a energia, a impressora, as falhas, o valor da sua hora, as taxas e a margem
            para as próximas vezes.
          </p>
          <Button variant="secondary" onClick={saveDefaults} disabled={pending}>
            <Save /> Salvar como padrão
          </Button>
        </div>
      </div>

      {product ? null : (
        <SaveAsProductModal
          open={saveOpen}
          onOpenChange={setSaveOpen}
          products={products}
          summary={
            <>
              Preço {formatBRL(calculation.priceCents)} · custo {formatBRL(calculation.costCents)}
              {calculation.filamentGrams ? ` · ${calculation.filamentGrams} g` : ""}
              {calculation.printMinutes ? ` · ${formatMinutes(calculation.printMinutes)}` : ""} por peça
            </>
          }
          onSave={async (target) => {
            const result = await saveCalculationToProductAction({ ...target, ...calculation });
            if (!result.ok) return result.error;
            toast.success(target.productId ? `“${result.data.name}” atualizado` : `“${result.data.name}” cadastrado`, {
              action: { label: "Ver produtos", onClick: () => router.push("/produtos") },
            });
            return null;
          }}
        />
      )}
    </div>
  );
}

function SaveAsProductModal({
  open,
  onOpenChange,
  products,
  summary,
  onSave,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  products: { id: number; name: string }[];
  summary: ReactNode;
  /** Devolve a mensagem de erro, ou null se deu certo. */
  onSave: (target: { productId: number | null; name: string }) => Promise<string | null>;
}) {
  const [mode, setMode] = useState<"novo" | "existente">("novo");
  const [name, setName] = useState("");
  const [productId, setProductId] = useState<number | null>(products[0]?.id ?? null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const message = await onSave(mode === "novo" ? { productId: null, name } : { productId, name: "" });
      if (message) return setError(message);
      setName("");
      onOpenChange(false);
    });
  }

  return (
    <Modal open={open} onOpenChange={onOpenChange} title="Salvar no catálogo" description={summary}>
      <form onSubmit={submit} className="space-y-4 pb-1">
        {products.length > 0 ? (
          <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Onde salvar">
            {(
              [
                ["novo", "Produto novo"],
                ["existente", "Atualizar um produto"],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={mode === value}
                onClick={() => setMode(value)}
                className={cn(
                  "h-10 rounded-xl border text-sm font-medium transition-colors",
                  mode === value ? "border-accent bg-accent-soft text-accent-ink" : "border-line-strong text-ink-2 hover:bg-hover",
                )}
              >
                {label}
              </button>
            ))}
          </div>
        ) : null}

        {mode === "novo" ? (
          <Field label="Nome do produto" htmlFor="calc-product-name">
            <Input
              id="calc-product-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex.: Vaso geométrico 15cm"
              maxLength={120}
              required
              autoFocus
            />
          </Field>
        ) : (
          <Field label="Produto" htmlFor="calc-product-id" hint="Preço, custo, gramas e tempo dele serão trocados por estes.">
            <Select
              id="calc-product-id"
              value={productId ?? ""}
              onChange={(e) => setProductId(e.target.value ? Number(e.target.value) : null)}
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </Select>
          </Field>
        )}

        <FormError message={error} />
        <Button type="submit" size="lg" className="w-full" disabled={pending || (mode === "novo" ? !name.trim() : !productId)}>
          {pending ? "Salvando…" : "Salvar"}
        </Button>
      </form>
    </Modal>
  );
}
