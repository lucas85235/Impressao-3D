import type { Metadata } from "next";
import { SaleForm } from "@/components/sales/sale-form";
import { PageHeader } from "@/components/ui/page";
import { todayISO } from "@/lib/dates";
import { requireUser } from "@/server/auth";
import { listCampaignOptions } from "@/server/queries/campaigns";
import { listCustomerOptions, listProductOptions, listUsedChannels } from "@/server/queries/catalog";
import { parseId } from "@/server/validation";

export const metadata: Metadata = { title: "Nova venda" };

export default async function NewSalePage({
  searchParams,
}: {
  searchParams: Promise<{ cliente?: string; campanha?: string }>;
}) {
  await requireUser();
  const sp = await searchParams;
  const today = todayISO();
  const [customers, products, channels, campaigns] = await Promise.all([
    listCustomerOptions(),
    listProductOptions(),
    listUsedChannels(),
    listCampaignOptions(today),
  ]);
  const defaultCustomerId = parseId(sp.cliente);
  // Vindo de uma campanha: já marca a campanha e o produto divulgado.
  const campaign = campaigns.find((c) => c.id === parseId(sp.campanha)) ?? null;

  return (
    <>
      <PageHeader title="Nova venda" back={{ href: "/vendas", label: "Vendas" }} />
      <SaleForm
        customers={customers}
        products={products}
        channels={channels}
        campaigns={campaigns}
        today={today}
        defaultCustomerId={customers.some((c) => c.id === defaultCustomerId) ? defaultCustomerId : null}
        defaultCampaignId={campaign?.id ?? null}
        defaultProductId={campaign?.productId ?? null}
      />
    </>
  );
}
