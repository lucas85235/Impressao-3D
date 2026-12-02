import { describe, expect, it } from "vitest";
import {
  breakEvenPieces,
  buildCaptions,
  buildHashtags,
  buildQuickReply,
  campaignDays,
  campaignStatus,
  cityName,
  cityTag,
  easterSunday,
  findCommercialDate,
  plannedBudgetCents,
  suggestInterests,
  summarizeCampaign,
  upcomingCommercialDates,
} from "./campaigns";

describe("período e orçamento", () => {
  it("define a situação pelas datas", () => {
    expect(campaignStatus("2026-12-10", "2026-12-16", "2026-12-02")).toBe("agendada");
    expect(campaignStatus("2026-12-01", "2026-12-07", "2026-12-02")).toBe("ativa");
    expect(campaignStatus("2026-12-01", "2026-12-07", "2026-12-07")).toBe("ativa");
    expect(campaignStatus("2026-11-01", "2026-11-07", "2026-12-02")).toBe("encerrada");
  });

  it("conta os dias incluindo o primeiro e o último", () => {
    expect(campaignDays("2026-12-01", "2026-12-07")).toBe(7);
    expect(campaignDays("2026-12-01", "2026-12-01")).toBe(1);
    expect(plannedBudgetCents(1000, "2026-12-01", "2026-12-07")).toBe(7000);
  });

  it("calcula quantas peças pagam o anúncio", () => {
    expect(breakEvenPieces(7000, 3840)).toBe(2); // R$ 70 ÷ R$ 38,40 de lucro por peça
    expect(breakEvenPieces(7000, 7000)).toBe(1);
    expect(breakEvenPieces(0, 3840)).toBe(0);
    expect(breakEvenPieces(7000, 0)).toBeNull();
  });
});

describe("região e público", () => {
  it("extrai o nome e a hashtag da cidade", () => {
    expect(cityName("Campinas, SP")).toBe("Campinas");
    expect(cityName("São José dos Campos - SP")).toBe("São José dos Campos");
    expect(cityName("  ")).toBeNull();
    expect(cityTag("São José dos Campos - SP")).toBe("saojosedoscampos");
    expect(cityTag(null)).toBeNull();
  });

  it("sugere interesses pelo tema do produto", () => {
    expect(suggestInterests("Decoração", "Vaso geométrico")).toEqual([
      "Decoração de interiores",
      "Design de interiores",
      "Casa e jardim",
      "Impressão 3D",
      "Artesanato",
      "Presentes",
    ]);
    expect(suggestInterests(null)).toEqual(["Impressão 3D", "Artesanato", "Presentes"]);
  });
});

describe("textos", () => {
  const base = {
    productName: "Vaso geométrico 15cm",
    priceCents: 4990,
    category: "Decoração",
    city: "Campinas, SP",
    whatsapp: "(19) 99999-8888",
    instagram: "camadasatelie3d",
  };

  it("monta hashtags com a cidade e o tema", () => {
    expect(buildHashtags(base)).toEqual([
      "#impressao3d",
      "#impressão3d",
      "#feitoem3d",
      "#campinas",
      "#presentescampinas",
      "#decoracao",
      "#decor",
      "#personalizado",
    ]);
  });

  it("gera três legendas com preço, cidade e o convite certo para o objetivo", () => {
    const [first, second, third] = buildCaptions({ ...base, goal: "mensagens" });
    expect(first).toContain("Vaso geométrico 15cm, com impressão 3D feita aqui em Campinas!");
    expect(first).toContain("💰 R$ 49,90");
    expect(first).toContain("Chama no WhatsApp (19) 99999-8888");
    expect(first).not.toContain(" ");
    expect(second).toContain("A partir de R$ 49,90.");
    expect(third).toContain("Entrega ou retirada em Campinas e região.");
    expect(buildCaptions({ ...base, goal: "perfil" })[0]).toContain("Siga @camadasatelie3d");
    expect(buildCaptions({ ...base, goal: "site" })[0]).toContain("link da bio");
  });

  it("funciona sem produto, preço, cidade ou contatos", () => {
    const [first, , third] = buildCaptions({
      productName: null,
      priceCents: null,
      category: null,
      city: null,
      goal: "mensagens",
      whatsapp: null,
      instagram: null,
    });
    expect(first).toContain("Peças personalizadas, com impressão 3D feita por aqui!");
    expect(first).toContain("Chama no Direct");
    expect(first).not.toContain("💰");
    expect(third).toContain("Entrega ou retirada combinada com você.");
  });

  it("monta a resposta rápida para quem chamar", () => {
    expect(buildQuickReply({ productName: "Vaso geométrico 15cm", priceCents: 4990 })).toContain(
      "Sobre Vaso geométrico 15cm: sai por R$ 49,90, feito sob encomenda",
    );
  });
});

describe("datas comemorativas", () => {
  it("calcula a Páscoa e as datas móveis", () => {
    expect(easterSunday(2026)).toBe("2026-04-05");
    expect(easterSunday(2027)).toBe("2027-03-28");
    expect(findCommercialDate("dia-das-maes", "2027-01-01")?.date).toBe("2027-05-09");
    expect(findCommercialDate("dia-dos-pais", "2026-01-01")?.date).toBe("2026-08-09");
    expect(findCommercialDate("black-friday", "2026-01-01")?.date).toBe("2026-11-27");
  });

  it("lista as próximas datas com 3 semanas de antecedência", () => {
    const next = upcomingCommercialDates("2026-12-02", 3);
    expect(next.map((d) => d.key)).toEqual(["natal", "dia-da-mulher", "pascoa"]);
    expect(next[0]).toMatchObject({ date: "2026-12-25", startBy: "2026-12-04" });
  });
});

describe("summarizeCampaign", () => {
  it("calcula vendas, lucro, retorno e custo por cliente", () => {
    const s = summarizeCampaign({
      investmentCents: 7000,
      results: 14,
      sales: [
        { totalCents: 4990, costCents: 1150, newCustomer: true },
        { totalCents: 9980, costCents: 2300, newCustomer: true },
        { totalCents: 4990, costCents: 1150, newCustomer: false },
      ],
    });
    expect(s.salesCount).toBe(3);
    expect(s.soldCents).toBe(19960);
    expect(s.grossProfitCents).toBe(19960 - 4600);
    expect(s.netCents).toBe(19960 - 4600 - 7000);
    expect(s.newCustomers).toBe(2);
    expect(s.salesPerReal).toBeCloseTo(2.851, 3);
    expect(s.costPerNewCustomerCents).toBe(3500);
    expect(s.costPerResultCents).toBe(500);
  });

  it("não divide por zero sem investimento, vendas ou resultados", () => {
    const s = summarizeCampaign({ investmentCents: 0, results: null, sales: [] });
    expect(s.salesPerReal).toBeNull();
    expect(s.costPerNewCustomerCents).toBeNull();
    expect(s.costPerResultCents).toBeNull();
    expect(s.netCents).toBe(0);
  });
});
