// Padrões das configurações (sem imports de servidor: usado também no cliente).

/** Valores que a calculadora de custo usa sempre que abre (editáveis e salvos pelo usuário). */
export type CalculatorDefaults = {
  filamentPricePerKgCents: number;
  energyCentsPerKwh: number;
  printerWatts: number;
  printerPriceCents: number;
  printerLifetimeHours: number;
  failurePercent: number;
  laborCentsPerHour: number;
  feesPercent: number;
  fixedFeeCents: number;
  marginPercent: number;
};

export const DEFAULT_CALCULATOR: CalculatorDefaults = {
  filamentPricePerKgCents: 12_000, // R$ 120/kg
  energyCentsPerKwh: 95, // R$ 0,95/kWh
  printerWatts: 150,
  printerPriceCents: 400_000, // R$ 4.000
  printerLifetimeHours: 5_000,
  failurePercent: 10,
  laborCentsPerHour: 2_500, // R$ 25/h
  feesPercent: 0,
  fixedFeeCents: 0,
  marginPercent: 50,
};

export type AppSettings = {
  businessName: string;
  pixKey: string;
  /** Cidade/região onde você vende (campanhas e legendas). */
  businessCity: string;
  /** WhatsApp para os clientes chamarem (vai nas legendas das campanhas). */
  businessWhatsapp: string;
  /** @ do Instagram, sem o "@". */
  instagramHandle: string;
  /** Quantos dias antes do vencimento a cobrança entra nos lembretes. */
  reminderDaysAhead: number;
  templateReminder: string;
  templateOverdue: string;
  /** Última data (YYYY-MM-DD) em que o resumo diário foi enviado. */
  lastDigestDate: string | null;
  calculator: CalculatorDefaults;
};

export const DEFAULT_TEMPLATE_REMINDER = [
  "Oi, {cliente}! Tudo bem? 😊",
  "Passando para lembrar do pagamento de {valor} {parcela} referente a \"{pedido}\", com vencimento em {vencimento}.",
  "{pix}",
  "Qualquer dúvida é só me chamar. Obrigado!",
].join("\n");

export const DEFAULT_TEMPLATE_OVERDUE = [
  "Oi, {cliente}! Tudo bem?",
  "O pagamento de {valor} {parcela} referente a \"{pedido}\" venceu em {vencimento} e ainda consta em aberto aqui.",
  "{pix}",
  "Se já tiver pago, me avisa que eu atualizo. Obrigado!",
].join("\n");

export const DEFAULT_SETTINGS: AppSettings = {
  businessName: "Minha Loja 3D",
  pixKey: "",
  businessCity: "",
  businessWhatsapp: "",
  instagramHandle: "",
  reminderDaysAhead: 3,
  templateReminder: DEFAULT_TEMPLATE_REMINDER,
  templateOverdue: DEFAULT_TEMPLATE_OVERDUE,
  lastDigestDate: null,
  calculator: DEFAULT_CALCULATOR,
};

export const TEMPLATE_PLACEHOLDERS = [
  { key: "{cliente}", label: "Primeiro nome do cliente" },
  { key: "{valor}", label: "Valor em aberto" },
  { key: "{vencimento}", label: "Data de vencimento" },
  { key: "{parcela}", label: "\"(parcela 2/3)\" quando parcelado" },
  { key: "{pedido}", label: "Título da venda" },
  { key: "{pix}", label: "\"Chave Pix: ...\" (se configurada)" },
  { key: "{loja}", label: "Nome do seu negócio" },
];
