import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CampaignForm } from "@/components/campaigns/campaign-form";
import { PageHeader } from "@/components/ui/page";
import { todayISO } from "@/lib/dates";
import { requireUser } from "@/server/auth";
import { getCampaignDetail } from "@/server/queries/campaigns";
import { listProductOptions } from "@/server/queries/catalog";
import { getSettings } from "@/server/settings";
import { parseId } from "@/server/validation";

export const metadata: Metadata = { title: "Editar campanha" };

export default async function EditCampaignPage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser();
  const campaignId = parseId((await params).id);
  const today = todayISO();
  const campaign = campaignId ? await getCampaignDetail(campaignId, today) : null;
  if (!campaign) notFound();

  const [settings, catalog] = await Promise.all([getSettings(), listProductOptions()]);
  // Mantém no seletor o produto da campanha mesmo que tenha saído do catálogo.
  const products =
    campaign.product && !catalog.some((p) => p.id === campaign.product!.id) ? [...catalog, campaign.product] : catalog;

  return (
    <>
      <PageHeader title="Editar campanha" back={{ href: `/campanhas/${campaign.id}`, label: campaign.name }} />
      <CampaignForm
        products={products}
        business={{ city: settings.businessCity, whatsapp: settings.businessWhatsapp, instagram: settings.instagramHandle }}
        today={today}
        initial={{
          id: campaign.id,
          name: campaign.name,
          productId: campaign.productId,
          goal: campaign.goal,
          city: campaign.city,
          radiusKm: campaign.radiusKm,
          ageMin: campaign.ageMin,
          ageMax: campaign.ageMax,
          interests: campaign.interests,
          dailyBudgetCents: campaign.dailyBudgetCents,
          startDate: campaign.startDate,
          endDate: campaign.endDate,
          caption: campaign.caption,
          notes: campaign.notes,
        }}
      />
    </>
  );
}
