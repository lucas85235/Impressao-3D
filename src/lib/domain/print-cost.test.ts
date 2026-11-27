import { describe, expect, it } from "vitest";
import { computePrintCost, machineCentsPerHour, priceOutcome, roundUpToNinety, suggestPrice, type PrintCostInput } from "./print-cost";

const base: PrintCostInput = {
  filaments: [{ pricePerKgCents: 12_000, grams: 50 }], // PLA R$ 120/kg, 50 g
  printMinutes: 180, // 3 h
  piecesPerPrint: 1,
  printerWatts: 150,
  energyCentsPerKwh: 95, // R$ 0,95/kWh
  machineCentsPerHour: 80, // R$ 0,80/h
  failurePercent: 10,
  laborMinutesPerPiece: 0,
  laborCentsPerHour: 2_500,
  extrasCentsPerPiece: 0,
};

describe("computePrintCost", () => {
  it("soma filamento, energia, máquina e falhas de uma peça", () => {
    const c = computePrintCost(base);
    expect(c.filamentCents).toBe(600); // 50 g × R$ 120/kg
    expect(c.energyCents).toBe(43); // 0,15 kW × 3 h × R$ 0,95 = R$ 0,4275
    expect(c.machineCents).toBe(240); // 3 h × R$ 0,80
    expect(c.failureCents).toBe(88); // 10% de R$ 8,8275
    expect(c.laborCents).toBe(0);
    expect(c.extrasCents).toBe(0);
    expect(c.unitCents).toBe(971);
    expect(c.gramsPerPiece).toBe(50);
    expect(c.minutesPerPiece).toBe(180);
  });

  it("divide a mesa entre as peças e soma mão de obra e extras por peça", () => {
    const c = computePrintCost({
      ...base,
      filaments: [
        { pricePerKgCents: 12_000, grams: 100 },
        { pricePerKgCents: 15_000, grams: 20 },
      ],
      printMinutes: 240,
      piecesPerPrint: 4,
      laborMinutesPerPiece: 15,
      laborCentsPerHour: 3_000,
      extrasCentsPerPiece: 150,
    });
    expect(c.filamentCents).toBe(375); // (R$ 12 + R$ 3) ÷ 4
    expect(c.energyCents).toBe(14); // 0,15 × 4 h × 95 ÷ 4 = 14,25
    expect(c.machineCents).toBe(80); // 4 h × 80 ÷ 4
    expect(c.failureCents).toBe(47); // 10% de 469,25
    expect(c.laborCents).toBe(750); // 15 min a R$ 30/h
    expect(c.extrasCents).toBe(150);
    expect(c.unitCents).toBe(375 + 14 + 80 + 47 + 750 + 150);
    expect(c.gramsPerPiece).toBe(30);
    expect(c.minutesPerPiece).toBe(60);
  });

  it("trata valores vazios, negativos ou inválidos como zero e no mínimo 1 peça", () => {
    const c = computePrintCost({
      ...base,
      filaments: [{ pricePerKgCents: Number.NaN, grams: -5 }],
      printMinutes: -10,
      piecesPerPrint: 0,
      failurePercent: Number.POSITIVE_INFINITY,
    });
    expect(c.unitCents).toBe(0);
    expect(c.gramsPerPiece).toBe(0);
  });
});

describe("machineCentsPerHour", () => {
  it("divide o preço da impressora pelas horas de vida útil", () => {
    expect(machineCentsPerHour(400_000, 5_000)).toBe(80);
    expect(machineCentsPerHour(350_000, 3_000)).toBe(117);
    expect(machineCentsPerHour(400_000, 0)).toBe(0);
  });
});

describe("preço sugerido e resultado da venda", () => {
  it("deixa a margem pedida sobre o preço", () => {
    expect(suggestPrice(971, { feesPercent: 0, fixedFeeCents: 0 }, 50)).toBe(1942);
    const outcome = priceOutcome(1942, 971, { feesPercent: 0, fixedFeeCents: 0 });
    expect(outcome.profitCents).toBe(971);
    expect(outcome.marginPercent).toBeCloseTo(50);
  });

  it("cobre taxas percentuais e fixas", () => {
    const fees = { feesPercent: 10, fixedFeeCents: 300 };
    const price = suggestPrice(971, fees, 30);
    expect(price).toBe(2119); // (9,71 + 3,00) ÷ 0,6 = 21,183…
    const outcome = priceOutcome(price!, 971, fees);
    expect(outcome.feesCents).toBe(212 + 300);
    expect(outcome.profitCents).toBe(636);
    expect(outcome.marginPercent!).toBeGreaterThanOrEqual(30);
  });

  it("sugere zero (e não -0) quando ainda não há custo", () => {
    expect(Object.is(suggestPrice(0, { feesPercent: 0, fixedFeeCents: 0 }, 50), 0)).toBe(true);
  });

  it("não sugere preço quando taxas + margem chegam a 100%", () => {
    expect(suggestPrice(971, { feesPercent: 40, fixedFeeCents: 0 }, 60)).toBeNull();
  });

  it("mostra prejuízo quando o preço não cobre custo e taxas", () => {
    const outcome = priceOutcome(1000, 971, { feesPercent: 20, fixedFeeCents: 0 });
    expect(outcome.profitCents).toBe(-171);
    expect(outcome.marginPercent).toBeCloseTo(-17.1);
    expect(priceOutcome(0, 971, { feesPercent: 0, fixedFeeCents: 0 }).marginPercent).toBeNull();
  });

  it("arredonda para cima até terminar em ,90", () => {
    expect(roundUpToNinety(2317)).toBe(2390);
    expect(roundUpToNinety(2390)).toBe(2390);
    expect(roundUpToNinety(2395)).toBe(2490);
    expect(roundUpToNinety(0)).toBe(90);
  });
});
