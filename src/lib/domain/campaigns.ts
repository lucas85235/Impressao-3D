// Campanhas de impulsionamento no Instagram: regras puras (planejamento, textos e retorno).
import type { CampaignGoal } from "../constants";
import { addDays, daysBetween, toISO } from "../dates";
import { formatBRL } from "../money";

// ─── Período e orçamento ───────────────────────────────────────────────────

export type CampaignStatus = "agendada" | "ativa" | "encerrada";

export function campaignStatus(startDate: string, endDate: string, today: string): CampaignStatus {
  if (today < startDate) return "agendada";
  if (today > endDate) return "encerrada";
  return "ativa";
}

/** Dias de anúncio, contando o primeiro e o último. */
export function campaignDays(startDate: string, endDate: string): number {
  return Math.max(1, daysBetween(startDate, endDate) + 1);
}

export function plannedBudgetCents(dailyBudgetCents: number, startDate: string, endDate: string): number {
  return Math.max(0, dailyBudgetCents) * campaignDays(startDate, endDate);
}

/** Quantas peças é preciso vender para o anúncio se pagar (lucro por peça = preço − custo). */
export function breakEvenPieces(budgetCents: number, unitProfitCents: number): number | null {
  if (unitProfitCents <= 0) return null;
  return budgetCents <= 0 ? 0 : Math.ceil(budgetCents / unitProfitCents);
}

// ─── Região e público ──────────────────────────────────────────────────────

/** "Campinas, SP" → "Campinas"; "São José dos Campos - SP" → "São José dos Campos". */
export function cityName(city: string | null | undefined): string | null {
  const name = city?.split(/,|\/|\(| - /)[0]?.trim();
  return name || null;
}

/** "São José dos Campos" → "saojosedoscampos" (para hashtag). */
export function cityTag(city: string | null | undefined): string | null {
  const tag = cityName(city)
    ?.normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
  return tag || null;
}

const INTERESTS_BY_THEME: [RegExp, string[]][] = [
  [/decor|casa|vaso|lumin|quadro|planta/i, ["Decoração de interiores", "Design de interiores", "Casa e jardim"]],
  [/brinde|presente|chaveir|lembranc/i, ["Presentes", "Datas comemorativas", "Artesanato"]],
  [/miniatur|rpg|geek|jogo|action|figure|anime|colecion/i, ["RPG", "Jogos de tabuleiro", "Colecionáveis", "Anime"]],
  [/festa|bolo|casamento|aniversar|batizado/i, ["Festas", "Casamento", "Aniversário", "Confeitaria"]],
  [/utilidad|organiz|suporte|escrit|ferrament|headset/i, ["Organização", "Escritório em casa", "Tecnologia"]],
  [/pet|cachorr|gato/i, ["Animais de estimação", "Cachorros", "Gatos"]],
  [/cosplay|fantasia/i, ["Cosplay", "Cultura pop"]],
];
const BASE_INTERESTS = ["Impressão 3D", "Artesanato", "Presentes"];

/** Interesses sugeridos para o público, a partir da categoria e do nome do produto. */
export function suggestInterests(...texts: (string | null | undefined)[]): string[] {
  const haystack = texts.filter(Boolean).join(" ");
  const found = INTERESTS_BY_THEME.filter(([re]) => re.test(haystack)).flatMap(([, list]) => list);
  return [...new Set([...found, ...BASE_INTERESTS])].slice(0, 8);
}

// ─── Textos ────────────────────────────────────────────────────────────────

export type CaptionInput = {
  productName: string | null;
  priceCents: number | null;
  category: string | null;
  city: string | null;
  goal: CampaignGoal;
  /** WhatsApp já formatado para exibir, ex.: "(19) 99999-8888". */
  whatsapp: string | null;
  /** @ do Instagram, sem o "@". */
  instagram: string | null;
};

const price = (cents: number | null) => (cents && cents > 0 ? formatBRL(cents).replace(/ /g, " ") : null);

export function buildHashtags({ city, category, productName }: Pick<CaptionInput, "city" | "category" | "productName">): string[] {
  const tags = ["#impressao3d", "#impressão3d", "#feitoem3d"];
  const tag = cityTag(city);
  if (tag) tags.push(`#${tag}`, `#presentes${tag}`);
  const theme = `${category ?? ""} ${productName ?? ""}`;
  if (/decor|vaso|lumin|casa/i.test(theme)) tags.push("#decoracao", "#decor");
  if (/miniatur|rpg|action|figure/i.test(theme)) tags.push("#miniaturas", "#rpg");
  if (/festa|bolo|casamento/i.test(theme)) tags.push("#festapersonalizada", "#topodebolo");
  if (/brinde|presente|chaveir|lembranc/i.test(theme)) tags.push("#presentepersonalizado", "#brindes");
  tags.push("#personalizado");
  return [...new Set(tags)].slice(0, 10);
}

function callToAction(goal: CampaignGoal, whatsapp: string | null, instagram: string | null): string {
  switch (goal) {
    case "mensagens":
      return whatsapp ? `📲 Chama no WhatsApp ${whatsapp} ou aqui no Direct!` : "📩 Chama no Direct e faça sua encomenda!";
    case "perfil":
      return instagram ? `👉 Siga @${instagram} e veja todas as peças.` : "👉 Siga o perfil e veja todas as peças.";
    case "site":
      return "🔗 Encomende pelo link da bio.";
  }
}

const join = (lines: (string | null)[]) => lines.filter((l): l is string => l !== null).join("\n");

/** Três sugestões de legenda (oferta direta, presente, agenda aberta) para a publicação turbinada. */
export function buildCaptions(input: CaptionInput): string[] {
  const city = cityName(input.city);
  const name = input.productName?.trim() || null;
  const value = price(input.priceCents);
  const cta = callToAction(input.goal, input.whatsapp, input.instagram);
  const hashtags = buildHashtags(input).join(" ");

  return [
    join([
      `✨ ${name ?? "Peças personalizadas"}, com impressão 3D feita ${city ? `aqui em ${city}` : "por aqui"}!`,
      value ? `💰 ${value}` : null,
      "🎨 Sob encomenda: você escolhe a cor, o tamanho e a personalização.",
      cta,
      "",
      hashtags,
    ]),
    join([
      `Procurando um presente diferente${city ? ` em ${city}` : ""}? 🎁`,
      `${name ? `${name}: ` : ""}impressão 3D peça por peça, com acabamento caprichado.`,
      value ? `A partir de ${value}.` : null,
      cta,
      "",
      hashtags,
    ]),
    join([
      `🔥 Agenda de encomendas aberta${city ? ` em ${city}` : ""}!`,
      name ? `${name}${value ? ` por ${value}` : ""}.` : null,
      city ? `🚚 Entrega ou retirada em ${city} e região.` : "🚚 Entrega ou retirada combinada com você.",
      cta,
      "",
      hashtags,
    ]),
  ];
}

/** Resposta pronta para quem chamar por causa do anúncio. */
export function buildQuickReply({ productName, priceCents }: { productName: string | null; priceCents: number | null }): string {
  const value = price(priceCents);
  return join([
    "Oi! Que bom que você viu nosso anúncio 😊",
    productName ? `Sobre ${productName}: ${value ? `sai por ${value}, ` : ""}feito sob encomenda e do seu jeito.` : null,
    "Qual cor e tamanho você prefere? Assim já te passo o valor certinho e o prazo de entrega.",
  ]);
}

// ─── Datas comemorativas ───────────────────────────────────────────────────

export type CommercialDate = { key: string; name: string; date: string; /** Quando começar a anunciar. */ startBy: string };

/** n-ésimo dia da semana do mês (weekday: 0 = domingo). Ex.: 2º domingo de maio. */
function nthWeekday(year: number, month: number, weekday: number, n: number): string {
  const first = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  const day = 1 + ((weekday - first + 7) % 7) + (n - 1) * 7;
  return toISO(year, month, day);
}

/** Domingo de Páscoa (algoritmo gregoriano anônimo). */
export function easterSunday(year: number): string {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return toISO(year, month, day);
}

function datesOf(year: number): Omit<CommercialDate, "startBy">[] {
  return [
    { key: "dia-da-mulher", name: "Dia da Mulher", date: toISO(year, 3, 8) },
    { key: "pascoa", name: "Páscoa", date: easterSunday(year) },
    { key: "dia-das-maes", name: "Dia das Mães", date: nthWeekday(year, 5, 0, 2) },
    { key: "dia-dos-namorados", name: "Dia dos Namorados", date: toISO(year, 6, 12) },
    { key: "dia-dos-pais", name: "Dia dos Pais", date: nthWeekday(year, 8, 0, 2) },
    { key: "dia-das-criancas", name: "Dia das Crianças", date: toISO(year, 10, 12) },
    { key: "dia-do-professor", name: "Dia do Professor", date: toISO(year, 10, 15) },
    { key: "black-friday", name: "Black Friday", date: addDays(nthWeekday(year, 11, 4, 4), 1) },
    { key: "natal", name: "Natal", date: toISO(year, 12, 25) },
  ];
}

/** Próximas datas boas para vender, com a data para começar a anunciar (3 semanas antes). */
export function upcomingCommercialDates(today: string, count = 4): CommercialDate[] {
  const year = Number(today.slice(0, 4));
  return [...datesOf(year), ...datesOf(year + 1)]
    .filter((d) => d.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, count)
    .map((d) => ({ ...d, startBy: addDays(d.date, -21) }));
}

export function findCommercialDate(key: string, today: string): CommercialDate | null {
  return upcomingCommercialDates(today, 20).find((d) => d.key === key) ?? null;
}

// ─── Retorno ───────────────────────────────────────────────────────────────

export type CampaignSale = { totalCents: number; costCents: number; newCustomer: boolean };

export type CampaignSummary = {
  investmentCents: number;
  salesCount: number;
  soldCents: number;
  /** Vendido − custo estimado dos itens. */
  grossProfitCents: number;
  /** Lucro bruto − investimento no anúncio. */
  netCents: number;
  newCustomers: number;
  /** Quanto voltou em vendas para cada R$ 1 investido. */
  salesPerReal: number | null;
  costPerNewCustomerCents: number | null;
  costPerResultCents: number | null;
};

export function summarizeCampaign({
  investmentCents,
  sales,
  results,
}: {
  investmentCents: number;
  sales: CampaignSale[];
  /** Mensagens, visitas ou cliques informados (do Instagram). */
  results: number | null;
}): CampaignSummary {
  const investment = Math.max(0, investmentCents);
  const soldCents = sales.reduce((s, x) => s + x.totalCents, 0);
  const grossProfitCents = soldCents - sales.reduce((s, x) => s + x.costCents, 0);
  const newCustomers = sales.filter((x) => x.newCustomer).length;
  return {
    investmentCents: investment,
    salesCount: sales.length,
    soldCents,
    grossProfitCents,
    netCents: grossProfitCents - investment,
    newCustomers,
    salesPerReal: investment > 0 ? soldCents / investment : null,
    costPerNewCustomerCents: investment > 0 && newCustomers > 0 ? Math.round(investment / newCustomers) : null,
    costPerResultCents: investment > 0 && results && results > 0 ? Math.round(investment / results) : null,
  };
}
