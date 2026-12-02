"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { pushSubscriptions } from "@/db/schema";
import { todayISO } from "@/lib/dates";
import { fail, ok, type ActionResult } from "@/lib/utils";
import { requireUser } from "@/server/auth";
import { isPushConfigured, sendPushToAll } from "@/server/push";
import { buildDailyDigest } from "@/server/reminders";
import { saveSettings } from "@/server/settings";
import { cents, firstIssue, parseId } from "@/server/validation";

const businessSchema = z.object({
  businessName: z.string().trim().min(1, "Informe o nome do negócio.").max(80),
  pixKey: z.string().trim().max(140),
  reminderDaysAhead: z.number().int().min(0, "Mínimo 0 dias.").max(30, "Máximo 30 dias."),
  businessCity: z.string().trim().max(80, "Cidade: máximo 80 caracteres.").default(""),
  businessWhatsapp: z.string().trim().max(30, "WhatsApp: máximo 30 caracteres.").default(""),
  instagramHandle: z
    .string()
    .trim()
    .max(40, "Instagram: máximo 40 caracteres.")
    .transform((v) => v.replace(/^@/, "").replace(/^https?:\/\/(www\.)?instagram\.com\//i, "").replace(/\/+$/, ""))
    .default(""),
});

export async function saveBusinessSettingsAction(input: z.input<typeof businessSchema>): Promise<ActionResult> {
  await requireUser();
  const parsed = businessSchema.safeParse(input);
  if (!parsed.success) return fail(firstIssue(parsed.error));
  await saveSettings(parsed.data);
  revalidatePath("/", "layout");
  return ok();
}

const templatesSchema = z.object({
  templateReminder: z.string().trim().min(1, "A mensagem não pode ficar vazia.").max(1500),
  templateOverdue: z.string().trim().min(1, "A mensagem não pode ficar vazia.").max(1500),
});

export async function saveTemplatesAction(input: z.input<typeof templatesSchema>): Promise<ActionResult> {
  await requireUser();
  const parsed = templatesSchema.safeParse(input);
  if (!parsed.success) return fail(firstIssue(parsed.error));
  await saveSettings(parsed.data);
  revalidatePath("/", "layout");
  return ok();
}

// ─── Calculadora de custo ──────────────────────────────────────────────────

const percent = (max: number, label: string) =>
  z.number().min(0, `${label}: valor inválido.`).max(max, `${label}: máximo ${max}%.`);

const calculatorSchema = z.object({
  filamentPricePerKgCents: cents,
  energyCentsPerKwh: z.number().int().min(0).max(10_000, "Tarifa de energia muito alta."),
  printerWatts: z.number().int().min(0).max(5_000, "Potência máxima: 5.000 W."),
  printerPriceCents: cents,
  printerLifetimeHours: z.number().int().min(1, "Vida útil mínima: 1 hora.").max(1_000_000),
  failurePercent: percent(90, "Falhas"),
  laborCentsPerHour: cents,
  feesPercent: percent(90, "Taxas"),
  fixedFeeCents: cents,
  marginPercent: percent(95, "Margem"),
});

export async function saveCalculatorDefaultsAction(input: z.input<typeof calculatorSchema>): Promise<ActionResult> {
  await requireUser();
  const parsed = calculatorSchema.safeParse(input);
  if (!parsed.success) return fail(firstIssue(parsed.error));
  await saveSettings({ calculator: parsed.data });
  revalidatePath("/", "layout");
  return ok();
}

// ─── Notificações push ─────────────────────────────────────────────────────

const subscriptionSchema = z.object({
  // Serviços de push (FCM, Mozilla, Apple, WNS) sempre usam https.
  endpoint: z.url({ protocol: /^https$/ }).max(2000),
  keys: z.object({ p256dh: z.string().min(1).max(500), auth: z.string().min(1).max(200) }),
});

export async function savePushSubscriptionAction(subscription: unknown, userAgent: unknown): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = subscriptionSchema.safeParse(subscription);
  if (!parsed.success) return fail("Inscrição de notificação inválida.");
  const { endpoint, keys } = parsed.data;
  const ua = String(userAgent ?? "").slice(0, 300);
  await db
    .insert(pushSubscriptions)
    .values({ userId: user.id, endpoint, p256dh: keys.p256dh, auth: keys.auth, userAgent: ua })
    .onConflictDoUpdate({
      target: pushSubscriptions.endpoint,
      set: { userId: user.id, p256dh: keys.p256dh, auth: keys.auth, userAgent: ua },
    });
  revalidatePath("/configuracoes");
  return ok();
}

export async function removePushSubscriptionAction(endpointOrId: string | number): Promise<ActionResult> {
  await requireUser();
  if (typeof endpointOrId === "number") {
    const subId = parseId(endpointOrId);
    if (!subId) return fail("Dispositivo inválido.");
    await db.delete(pushSubscriptions).where(eq(pushSubscriptions.id, subId));
  } else if (typeof endpointOrId === "string" && endpointOrId.length <= 2000) {
    await db.delete(pushSubscriptions).where(eq(pushSubscriptions.endpoint, endpointOrId));
  } else {
    return fail("Dispositivo inválido.");
  }
  revalidatePath("/configuracoes");
  return ok();
}

export async function sendTestPushAction(): Promise<ActionResult<{ sent: number }>> {
  await requireUser();
  if (!isPushConfigured()) return fail("Configure as chaves VAPID no servidor (npm run vapid).");
  const digest = await buildDailyDigest(todayISO());
  const result = await sendPushToAll(
    digest ?? {
      title: "Notificações ativadas ✅",
      body: "Tudo certo! Você vai receber aqui o resumo diário das cobranças.",
      url: "/cobrancas",
      tag: "teste",
    },
  );
  if (result.devices === 0) return fail("Nenhum dispositivo inscrito. Ative as notificações primeiro.");
  if (result.sent === 0) return fail("Não foi possível entregar a notificação. Tente reativar neste dispositivo.");
  return ok({ sent: result.sent });
}
