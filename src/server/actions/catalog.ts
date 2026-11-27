"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/db";
import { customers, products, saleItems, sales } from "@/db/schema";
import { fail, ok, type ActionResult } from "@/lib/utils";
import { requireUser } from "@/server/auth";
import { cents, firstIssue, id, optionalText, parseId } from "@/server/validation";

// ─── Clientes ──────────────────────────────────────────────────────────────

const customerSchema = z.object({
  name: z.string().trim().min(1, "Informe o nome do cliente.").max(120),
  phone: optionalText(30),
  email: optionalText(120).refine((v) => !v || z.email().safeParse(v).success, "E-mail inválido."),
  instagram: optionalText(60).transform((v) => (v ? v.replace(/^@/, "") : v)),
  city: optionalText(80),
  notes: optionalText(2000),
});

export type CustomerInput = z.input<typeof customerSchema>;

export async function saveCustomerAction(
  customerId: number | null,
  input: CustomerInput,
): Promise<ActionResult<{ id: number; name: string; phone: string | null }>> {
  await requireUser();
  const parsed = customerSchema.safeParse(input);
  if (!parsed.success) return fail(firstIssue(parsed.error));
  let savedId: number;
  if (customerId != null) {
    const cid = parseId(customerId);
    if (!cid) return fail("Cliente inválido.");
    const updated = await db.update(customers).set(parsed.data).where(eq(customers.id, cid)).returning({ id: customers.id });
    if (updated.length === 0) return fail("Cliente não encontrado.");
    savedId = cid;
  } else {
    const [created] = await db.insert(customers).values(parsed.data).returning({ id: customers.id });
    savedId = created.id;
  }
  revalidatePath("/", "layout");
  return ok({ id: savedId, name: parsed.data.name, phone: parsed.data.phone });
}

export async function deleteCustomerAction(customerId: number): Promise<ActionResult> {
  await requireUser();
  const cid = parseId(customerId);
  if (!cid) return fail("Cliente inválido.");
  await db.transaction(async (tx) => {
    // As vendas continuam existindo, só perdem o vínculo com o cliente.
    await tx.update(sales).set({ customerId: null }).where(eq(sales.customerId, cid));
    await tx.delete(customers).where(eq(customers.id, cid));
  });
  revalidatePath("/", "layout");
  redirect("/clientes");
}

// ─── Produtos ──────────────────────────────────────────────────────────────

const productSchema = z.object({
  name: z.string().trim().min(1, "Informe o nome do produto.").max(120),
  category: optionalText(60),
  description: optionalText(2000),
  priceCents: cents,
  costCents: cents,
  filamentGrams: z.number().int().min(0).max(1_000_000).nullable(),
  printMinutes: z.number().int().min(0).max(1_000_000).nullable(),
  active: z.boolean(),
});

export type ProductInput = z.input<typeof productSchema>;

export async function saveProductAction(productId: number | null, input: ProductInput): Promise<ActionResult<{ id: number }>> {
  await requireUser();
  const parsed = productSchema.safeParse(input);
  if (!parsed.success) return fail(firstIssue(parsed.error));
  let savedId: number;
  if (productId != null) {
    const pid = parseId(productId);
    if (!pid) return fail("Produto inválido.");
    const updated = await db.update(products).set(parsed.data).where(eq(products.id, pid)).returning({ id: products.id });
    if (updated.length === 0) return fail("Produto não encontrado.");
    savedId = pid;
  } else {
    const [created] = await db.insert(products).values(parsed.data).returning({ id: products.id });
    savedId = created.id;
  }
  revalidatePath("/", "layout");
  return ok({ id: savedId });
}

const calculationSchema = z.object({
  /** null = cria um produto novo com `name`. */
  productId: id.nullable(),
  name: z.string().trim().max(120),
  priceCents: cents,
  costCents: cents,
  filamentGrams: z.number().int().min(0).max(1_000_000).nullable(),
  printMinutes: z.number().int().min(0).max(1_000_000).nullable(),
});

/** Grava o resultado da calculadora num produto (preço, custo, gramas e tempo por peça). */
export async function saveCalculationToProductAction(
  input: z.input<typeof calculationSchema>,
): Promise<ActionResult<{ id: number; name: string }>> {
  await requireUser();
  const parsed = calculationSchema.safeParse(input);
  if (!parsed.success) return fail(firstIssue(parsed.error));
  const { productId, name, ...values } = parsed.data;

  let saved: { id: number; name: string } | undefined;
  if (productId) {
    [saved] = await db
      .update(products)
      .set(values)
      .where(eq(products.id, productId))
      .returning({ id: products.id, name: products.name });
    if (!saved) return fail("Produto não encontrado.");
  } else {
    if (!name) return fail("Informe o nome do produto.");
    [saved] = await db.insert(products).values({ name, ...values }).returning({ id: products.id, name: products.name });
  }
  revalidatePath("/", "layout");
  return ok(saved);
}

export async function setProductActiveAction(productId: number, active: boolean): Promise<ActionResult> {
  await requireUser();
  const pid = parseId(productId);
  if (!pid || typeof active !== "boolean") return fail("Dados inválidos.");
  const updated = await db.update(products).set({ active }).where(eq(products.id, pid)).returning({ id: products.id });
  if (updated.length === 0) return fail("Produto não encontrado.");
  revalidatePath("/", "layout");
  return ok();
}

export async function deleteProductAction(productId: number): Promise<ActionResult> {
  await requireUser();
  const pid = parseId(productId);
  if (!pid) return fail("Produto inválido.");
  await db.transaction(async (tx) => {
    // Itens de vendas antigas mantêm a descrição; só perdem o vínculo com o catálogo.
    await tx.update(saleItems).set({ productId: null }).where(eq(saleItems.productId, pid));
    await tx.delete(products).where(eq(products.id, pid));
  });
  revalidatePath("/", "layout");
  return ok();
}
