"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/db";
import { campaigns, expenseCategories, expenses, products, sales } from "@/db/schema";
import { CAMPAIGN_GOALS } from "@/lib/constants";
import { daysBetween } from "@/lib/dates";
import { plannedBudgetCents } from "@/lib/domain/campaigns";
import { fail, ok, type ActionResult } from "@/lib/utils";
import { requireUser } from "@/server/auth";
import { cents, firstIssue, id, isoDate, optionalText, parseId, positiveCents } from "@/server/validation";

const MARKETING_CATEGORY = "Marketing e anúncios";

const campaignSchema = z
  .object({
    name: z.string().trim().min(1, "Dê um nome para a campanha.").max(120),
    productId: id.nullable(),
    goal: z.enum(CAMPAIGN_GOALS),
    city: optionalText(80),
    radiusKm: z.number().int().min(1, "Raio mínimo: 1 km.").max(80, "Raio máximo: 80 km."),
    ageMin: z.number().int().min(13, "Idade mínima: 13 anos.").max(65, "Idade mínima: até 65 anos."),
    ageMax: z.number().int().min(13, "Idade máxima: pelo menos 13 anos.").max(65, "Idade máxima: até 65 anos."),
    interests: optionalText(500),
    dailyBudgetCents: positiveCents,
    startDate: isoDate,
    endDate: isoDate,
    caption: optionalText(2200),
    notes: optionalText(2000),
  })
  .refine((v) => v.ageMax >= v.ageMin, { message: "A idade máxima precisa ser maior que a mínima.", path: ["ageMax"] })
  .refine((v) => v.endDate >= v.startDate, { message: "O fim precisa ser depois do início.", path: ["endDate"] })
  .refine((v) => daysBetween(v.startDate, v.endDate) < 366, { message: "Uma campanha pode durar até 1 ano.", path: ["endDate"] });

export type CampaignInput = z.input<typeof campaignSchema>;

export async function saveCampaignAction(campaignId: number | null, input: CampaignInput): Promise<ActionResult<{ id: number }>> {
  await requireUser();
  const parsed = campaignSchema.safeParse(input);
  if (!parsed.success) return fail(firstIssue(parsed.error));
  const data = parsed.data;

  if (data.productId) {
    const [p] = await db.select({ id: products.id }).from(products).where(eq(products.id, data.productId));
    if (!p) return fail("Produto não encontrado.");
  }

  let savedId: number;
  if (campaignId != null) {
    const cid = parseId(campaignId);
    if (!cid) return fail("Campanha inválida.");
    const [updated] = await db.update(campaigns).set(data).where(eq(campaigns.id, cid)).returning({ id: campaigns.id });
    if (!updated) return fail("Campanha não encontrada.");
    savedId = cid;
  } else {
    const [created] = await db.insert(campaigns).values(data).returning({ id: campaigns.id });
    savedId = created.id;
  }
  revalidatePath("/", "layout");
  return ok({ id: savedId });
}

const resultsSchema = z.object({
  spentCents: cents.nullable(),
  reach: z.number().int().min(0).max(1_000_000_000).nullable(),
  results: z.number().int().min(0).max(1_000_000_000).nullable(),
});

/** Números copiados do Instagram (quanto cobrou, alcance e resultados). */
export async function saveCampaignResultsAction(
  campaignId: number,
  input: z.input<typeof resultsSchema>,
): Promise<ActionResult> {
  await requireUser();
  const cid = parseId(campaignId);
  if (!cid) return fail("Campanha inválida.");
  const parsed = resultsSchema.safeParse(input);
  if (!parsed.success) return fail(firstIssue(parsed.error));
  const data = parsed.data;

  const found = await db.transaction(async (tx) => {
    const [row] = await tx.update(campaigns).set(data).where(eq(campaigns.id, cid)).returning({ expenseId: campaigns.expenseId });
    if (!row) return false;
    // Gasto já lançado acompanha o valor real cobrado.
    if (row.expenseId && data.spentCents && data.spentCents > 0) {
      await tx.update(expenses).set({ amountCents: data.spentCents }).where(eq(expenses.id, row.expenseId));
    }
    return true;
  });
  if (!found) return fail("Campanha não encontrada.");
  revalidatePath("/", "layout");
  return ok();
}

/** Lança (ou atualiza) o valor da campanha em Gastos, na categoria "Marketing e anúncios". */
export async function registerCampaignExpenseAction(campaignId: number): Promise<ActionResult<{ month: string }>> {
  await requireUser();
  const cid = parseId(campaignId);
  if (!cid) return fail("Campanha inválida.");

  const result = await db.transaction(async (tx): Promise<ActionResult<{ month: string }>> => {
    const [c] = await tx.select().from(campaigns).where(eq(campaigns.id, cid));
    if (!c) return fail("Campanha não encontrada.");
    const amountCents = c.spentCents ?? plannedBudgetCents(c.dailyBudgetCents, c.startDate, c.endDate);
    if (amountCents <= 0) return fail("Informe quanto a campanha custou.");

    const [category] = await tx
      .select({ id: expenseCategories.id })
      .from(expenseCategories)
      .where(eq(expenseCategories.name, MARKETING_CATEGORY));
    const values = {
      description: `Anúncio no Instagram: ${c.name}`.slice(0, 200),
      amountCents,
      date: c.startDate,
      categoryId: category?.id ?? null,
      supplier: "Instagram",
      paid: true,
    };

    let expenseId = c.expenseId;
    if (expenseId) {
      const [updated] = await tx.update(expenses).set(values).where(eq(expenses.id, expenseId)).returning({ id: expenses.id });
      if (!updated) expenseId = null; // o gasto foi apagado em Gastos: cria de novo
    }
    if (!expenseId) {
      const [created] = await tx.insert(expenses).values(values).returning({ id: expenses.id });
      await tx.update(campaigns).set({ expenseId: created.id }).where(eq(campaigns.id, cid));
    }
    return ok({ month: c.startDate.slice(0, 7) });
  });

  if (result.ok) revalidatePath("/", "layout");
  return result;
}

/** Exclui a campanha. As vendas continuam (só perdem o vínculo) e o gasto lançado fica em Gastos. */
export async function deleteCampaignAction(campaignId: number): Promise<ActionResult> {
  await requireUser();
  const cid = parseId(campaignId);
  if (!cid) return fail("Campanha inválida.");
  await db.transaction(async (tx) => {
    await tx.update(sales).set({ campaignId: null }).where(eq(sales.campaignId, cid));
    await tx.delete(campaigns).where(eq(campaigns.id, cid));
  });
  revalidatePath("/", "layout");
  redirect("/campanhas");
}
