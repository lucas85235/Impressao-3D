import type { Metadata } from "next";
import { CampaignForm } from "@/components/campaigns/campaign-form";
import { PageHeader } from "@/components/ui/page";
import { daysBetween, todayISO } from "@/lib/dates";
import { findCommercialDate } from "@/lib/domain/campaigns";
import { requireUser } from "@/server/auth";
import { listProductOptions } from "@/server/queries/catalog";
import { getSettings } from "@/server/settings";
import { parseId } from "@/server/validation";

export const metadata: Metadata = { title: "Nova campanha" };

export default async function NewCampaignPage({
  searchParams,
}: {
  searchParams: Promise<{ data?: string; produto?: string }>;
}) {
  await requireUser();
  const sp = await searchParams;
  const today = todayISO();
  const [settings, products] = await Promise.all([getSettings(), listProductOptions()]);

  // Atalho de data comemorativa: começa 3 semanas antes (ou hoje) e vai até a véspera.
  const date = sp.data ? findCommercialDate(sp.data, today) : null;
  const start = date ? (date.startBy > today ? date.startBy : today) : undefined;
  const productId = parseId(sp.produto);

  return (
    <>
      <PageHeader
        title="Nova campanha"
        description="Monte o anúncio aqui. No fim, o app mostra o passo a passo para turbinar no Instagram."
        back={{ href: "/campanhas", label: "Campanhas" }}
      />
      <CampaignForm
        products={products}
        business={{ city: settings.businessCity, whatsapp: settings.businessWhatsapp, instagram: settings.instagramHandle }}
        today={today}
        preset={{
          name: date ? `${date.name} ${date.date.slice(0, 4)}` : undefined,
          productId: products.some((p) => p.id === productId) ? productId : null,
          startDate: start,
          // Até a véspera da data (entre 3 e 21 dias).
          days: date && start ? Math.max(3, Math.min(21, daysBetween(start, date.date))) : undefined,
        }}
      />
    </>
  );
}
