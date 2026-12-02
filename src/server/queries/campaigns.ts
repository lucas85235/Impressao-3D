import "server-only";
import { and, asc, desc, eq, gte, inArray, notInArray, or } from "drizzle-orm";
import { db } from "@/db";
import { campaigns, customers, expenses, products, sales, type Campaign } from "@/db/schema";
import { INACTIVE_SALE_STATUSES } from "@/lib/constants";
import { addDays } from "@/lib/dates";
import { campaignStatus, plannedBudgetCents, summarizeCampaign, type CampaignStatus, type CampaignSummary } from "@/lib/domain/campaigns";

const activeSale = notInArray(sales.status, [...INACTIVE_SALE_STATUSES]);

/** Vendas (ativas) atribuídas às campanhas, marcando se foi a primeira compra do cliente. */
async function attributedSales(campaignIds: number[]) {
  if (campaignIds.length === 0) return [];
  const rows = await db
    .select({
      id: sales.id,
      campaignId: sales.campaignId,
      customerId: sales.customerId,
      customerName: customers.name,
      date: sales.date,
      title: sales.title,
      status: sales.status,
      totalCents: sales.totalCents,
      costCents: sales.costCents,
    })
    .from(sales)
    .leftJoin(customers, eq(customers.id, sales.customerId))
    .where(and(inArray(sales.campaignId, campaignIds), activeSale))
    .orderBy(desc(sales.date), desc(sales.id));

  // Primeira compra de cada cliente envolvido: se for desta campanha, é cliente novo que ela trouxe.
  const customerIds = [...new Set(rows.map((r) => r.customerId).filter((v): v is number => v != null))];
  const firstSaleByCustomer = new Map<number, number>();
  if (customerIds.length) {
    const history = await db
      .select({ customerId: sales.customerId, id: sales.id })
      .from(sales)
      .where(and(inArray(sales.customerId, customerIds), activeSale))
      .orderBy(asc(sales.date), asc(sales.id));
    for (const h of history) {
      if (h.customerId != null && !firstSaleByCustomer.has(h.customerId)) firstSaleByCustomer.set(h.customerId, h.id);
    }
  }
  return rows.map((r) => ({ ...r, newCustomer: r.customerId != null && firstSaleByCustomer.get(r.customerId) === r.id }));
}

export type CampaignRow = Campaign & {
  productName: string | null;
  status: CampaignStatus;
  plannedCents: number;
  /** true = ainda não informou quanto o Instagram cobrou (usa o previsto). */
  investmentIsEstimate: boolean;
  summary: CampaignSummary;
};

function withSummary(
  campaign: Campaign,
  productName: string | null,
  campaignSales: { totalCents: number; costCents: number; newCustomer: boolean }[],
  today: string,
): CampaignRow {
  const plannedCents = plannedBudgetCents(campaign.dailyBudgetCents, campaign.startDate, campaign.endDate);
  return {
    ...campaign,
    productName,
    status: campaignStatus(campaign.startDate, campaign.endDate, today),
    plannedCents,
    investmentIsEstimate: campaign.spentCents == null,
    summary: summarizeCampaign({
      investmentCents: campaign.spentCents ?? plannedCents,
      results: campaign.results,
      sales: campaignSales,
    }),
  };
}

export async function listCampaigns(today: string): Promise<CampaignRow[]> {
  const rows = await db
    .select({ campaign: campaigns, productName: products.name })
    .from(campaigns)
    .leftJoin(products, eq(products.id, campaigns.productId))
    .orderBy(desc(campaigns.startDate), desc(campaigns.id));
  const bySale = Map.groupBy(await attributedSales(rows.map((r) => r.campaign.id)), (s) => s.campaignId!);
  return rows.map((r) => withSummary(r.campaign, r.productName, bySale.get(r.campaign.id) ?? [], today));
}

export async function getCampaignDetail(id: number, today: string) {
  const [row] = await db
    .select({
      campaign: campaigns,
      product: {
        id: products.id,
        name: products.name,
        category: products.category,
        priceCents: products.priceCents,
        costCents: products.costCents,
      },
      expenseExists: expenses.id,
    })
    .from(campaigns)
    .leftJoin(products, eq(products.id, campaigns.productId))
    .leftJoin(expenses, eq(expenses.id, campaigns.expenseId))
    .where(eq(campaigns.id, id))
    .limit(1);
  if (!row) return null;
  const campaignSales = await attributedSales([id]);
  return {
    ...withSummary(row.campaign, row.product?.name ?? null, campaignSales, today),
    product: row.product?.id ? row.product : null,
    expenseLinked: row.expenseExists != null,
    sales: campaignSales,
  };
}

export type CampaignDetail = NonNullable<Awaited<ReturnType<typeof getCampaignDetail>>>;

/** Campanhas para escolher na venda: as ativas, futuras ou que acabaram há até 60 dias (e a atual da venda). */
export async function listCampaignOptions(today: string, includeId?: number | null) {
  return db
    .select({ id: campaigns.id, name: campaigns.name, productId: campaigns.productId })
    .from(campaigns)
    .where(
      includeId
        ? or(gte(campaigns.endDate, addDays(today, -60)), eq(campaigns.id, includeId))
        : gte(campaigns.endDate, addDays(today, -60)),
    )
    .orderBy(desc(campaigns.startDate), desc(campaigns.id));
}
