// Calculadora de custo de impressão 3D.
// Dinheiro em centavos. Cada parte do custo é arredondada para centavos e o custo da peça é a soma
// das partes, assim o que aparece na tela sempre fecha.

export type FilamentUse = {
  /** Preço do rolo por kg, em centavos. */
  pricePerKgCents: number;
  /** Gramas gastas na impressão inteira (a mesa toda). */
  grams: number;
};

export type PrintCostInput = {
  filaments: FilamentUse[];
  /** Tempo da impressão inteira, em minutos. */
  printMinutes: number;
  /** Quantas peças saem dessa impressão (mínimo 1). */
  piecesPerPrint: number;
  /** Consumo médio da impressora, em watts. */
  printerWatts: number;
  /** Tarifa de energia, em centavos por kWh. */
  energyCentsPerKwh: number;
  /** Desgaste da impressora, em centavos por hora de impressão. */
  machineCentsPerHour: number;
  /** % somado a filamento + energia + máquina para cobrir as impressões que falham. */
  failurePercent: number;
  /** Minutos de trabalho por peça (tirar suporte, lixar, pintar, embalar…). */
  laborMinutesPerPiece: number;
  laborCentsPerHour: number;
  /** Embalagem, tinta, ímãs, argolas… por peça. */
  extrasCentsPerPiece: number;
};

export type PrintCost = {
  filamentCents: number;
  energyCents: number;
  machineCents: number;
  failureCents: number;
  laborCents: number;
  extrasCents: number;
  /** Custo de uma peça: soma das partes acima. */
  unitCents: number;
  gramsPerPiece: number;
  minutesPerPiece: number;
};

/** Números inválidos, negativos ou NaN viram 0. */
const nonNeg = (n: number) => (Number.isFinite(n) && n > 0 ? n : 0);

export function computePrintCost(input: PrintCostInput): PrintCost {
  const pieces = Math.max(1, Math.floor(nonNeg(input.piecesPerPrint)));
  const minutes = nonNeg(input.printMinutes);
  const hours = minutes / 60;

  // Filamento, energia e máquina são da impressão inteira: divididos entre as peças.
  const filament = input.filaments.reduce((s, f) => s + (nonNeg(f.pricePerKgCents) * nonNeg(f.grams)) / 1000, 0) / pieces;
  const energy = ((nonNeg(input.printerWatts) / 1000) * hours * nonNeg(input.energyCentsPerKwh)) / pieces;
  const machine = (hours * nonNeg(input.machineCentsPerHour)) / pieces;
  const failure = ((filament + energy + machine) * nonNeg(input.failurePercent)) / 100;
  // Mão de obra e extras já são por peça.
  const labor = (nonNeg(input.laborMinutesPerPiece) / 60) * nonNeg(input.laborCentsPerHour);
  const extras = nonNeg(input.extrasCentsPerPiece);

  const parts = {
    filamentCents: Math.round(filament),
    energyCents: Math.round(energy),
    machineCents: Math.round(machine),
    failureCents: Math.round(failure),
    laborCents: Math.round(labor),
    extrasCents: Math.round(extras),
  };
  const totalGrams = input.filaments.reduce((s, f) => s + nonNeg(f.grams), 0);
  return {
    ...parts,
    unitCents: Object.values(parts).reduce((s, v) => s + v, 0),
    gramsPerPiece: totalGrams / pieces,
    minutesPerPiece: minutes / pieces,
  };
}

/** Desgaste por hora de impressão: preço da impressora ÷ horas de vida útil. */
export function machineCentsPerHour(printerPriceCents: number, lifetimeHours: number): number {
  return nonNeg(lifetimeHours) > 0 ? Math.round(nonNeg(printerPriceCents) / lifetimeHours) : 0;
}

export type SaleFees = {
  /** % cobrado sobre o preço (comissão do marketplace, taxa do cartão, imposto). */
  feesPercent: number;
  /** Valor fixo por venda, em centavos (ex.: tarifa por item do marketplace). */
  fixedFeeCents: number;
};

/**
 * Preço que paga o custo e as taxas e ainda deixa `marginPercent`% do preço como lucro:
 * preço = (custo + taxa fixa) ÷ (1 − (taxas% + margem%) ÷ 100), arredondado para cima.
 * Devolve null quando taxas + margem chegam a 100% (não existe preço que feche a conta).
 */
export function suggestPrice(unitCostCents: number, fees: SaleFees, marginPercent: number): number | null {
  const keep = 1 - (nonNeg(fees.feesPercent) + nonNeg(marginPercent)) / 100;
  if (keep <= 0) return null;
  // O epsilon evita que um erro de ponto flutuante (ex.: 1940,0000001) suba um centavo;
  // o Math.max evita o "-0" (que apareceria como "-R$ 0,00").
  return Math.max(0, Math.ceil((nonNeg(unitCostCents) + nonNeg(fees.fixedFeeCents)) / keep - 1e-9));
}

export type PriceOutcome = {
  feesCents: number;
  profitCents: number;
  /** Lucro ÷ preço, em %. null quando o preço é zero. */
  marginPercent: number | null;
};

/** O que sobra vendendo por `priceCents`: taxas, lucro e margem. */
export function priceOutcome(priceCents: number, unitCostCents: number, fees: SaleFees): PriceOutcome {
  const price = nonNeg(priceCents);
  const feesCents = Math.round((price * nonNeg(fees.feesPercent)) / 100) + nonNeg(fees.fixedFeeCents);
  const profitCents = price - nonNeg(unitCostCents) - feesCents;
  return { feesCents, profitCents, marginPercent: price > 0 ? (profitCents / price) * 100 : null };
}

/** Arredonda para cima até terminar em ,90: R$ 23,17 → R$ 23,90; R$ 23,95 → R$ 24,90. */
export function roundUpToNinety(cents: number): number {
  const candidate = Math.floor(nonNeg(cents) / 100) * 100 + 90;
  return candidate >= cents ? candidate : candidate + 100;
}
