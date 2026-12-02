import { CalendarHeart, Lightbulb, MapPin, Megaphone, Plus, ShoppingBag, TrendingDown, TrendingUp, UserPlus, Wallet } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { StatTile } from "@/components/charts/stat";
import { CampaignStatusChip } from "@/components/campaigns/campaign-status";
import { buttonClass } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { EmptyState, PageHeader } from "@/components/ui/page";
import { CAMPAIGN_GOAL_LABEL } from "@/lib/constants";
import { formatDateBR, formatDateShort, todayISO } from "@/lib/dates";
import { campaignDays, cityName, upcomingCommercialDates } from "@/lib/domain/campaigns";
import { formatBRL } from "@/lib/money";
import { cn } from "@/lib/utils";
import { requireUser } from "@/server/auth";
import { listCampaigns } from "@/server/queries/campaigns";

export const metadata: Metadata = { title: "Campanhas" };

const TIPS = [
  "Mostre a peça sendo impressa: vídeos curtos do processo chamam atenção e passam confiança.",
  "Diga que é da cidade: “feito aqui em …”, entrega ou retirada na região.",
  "Comece com R$ 10 por dia por 5 a 7 dias. Funcionou? Repita com a mesma peça ou aumente aos poucos.",
  "Responda as mensagens em minutos. A pessoa que chama pelo anúncio quer comprar agora.",
  "Marque a campanha em cada venda que vier do anúncio: é assim que o app mostra se valeu a pena.",
  "Anuncie de 2 a 3 semanas antes das datas comemorativas: é quando as pessoas procuram presentes.",
];

export default async function CampaignsPage() {
  await requireUser();
  const today = todayISO();
  const campaigns = await listCampaigns(today);
  const dates = upcomingCommercialDates(today, 4);

  const totals = campaigns.reduce(
    (acc, c) => ({
      invested: acc.invested + c.summary.investmentCents,
      sold: acc.sold + c.summary.soldCents,
      sales: acc.sales + c.summary.salesCount,
      newCustomers: acc.newCustomers + c.summary.newCustomers,
      net: acc.net + c.summary.netCents,
    }),
    { invested: 0, sold: 0, sales: 0, newCustomers: 0, net: 0 },
  );

  return (
    <>
      <PageHeader
        title="Campanhas"
        description="Impulsione suas peças no Instagram para quem mora perto e veja quanto voltou em vendas."
        actions={
          <Link href="/campanhas/nova" className={buttonClass()}>
            <Plus /> Nova campanha
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="min-w-0 space-y-4 xl:col-span-2">
          {campaigns.length > 0 ? (
            <>
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <StatTile label="Investido" icon={Wallet} value={formatBRL(totals.invested)} />
                <StatTile
                  label="Vendas"
                  icon={ShoppingBag}
                  value={formatBRL(totals.sold)}
                  footer={
                    <span className="text-xs text-ink-2">
                      {totals.sales} {totals.sales === 1 ? "venda" : "vendas"}
                    </span>
                  }
                />
                <StatTile label="Clientes novos" icon={UserPlus} value={String(totals.newCustomers)} />
                <StatTile
                  label="Retorno"
                  icon={totals.net >= 0 ? TrendingUp : TrendingDown}
                  value={formatBRL(totals.net)}
                  footer={<span className="text-xs text-ink-2">lucro das vendas − anúncios</span>}
                />
              </div>

              <ul className="grid grid-cols-1 gap-3 2xl:grid-cols-2">
                {campaigns.map((c) => (
                  <li key={c.id}>
                    <Link
                      href={`/campanhas/${c.id}`}
                      className="flex h-full flex-col rounded-2xl border border-line bg-surface p-4 shadow-card transition-colors hover:bg-hover"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h2 className="truncate font-semibold text-ink">{c.name}</h2>
                          <p className="mt-0.5 truncate text-xs text-ink-2">
                            {CAMPAIGN_GOAL_LABEL[c.goal]}
                            {c.productName ? ` · ${c.productName}` : ""}
                          </p>
                        </div>
                        <CampaignStatusChip status={c.status} />
                      </div>
                      <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-2">
                        <span>
                          {formatDateShort(c.startDate)} a {formatDateShort(c.endDate)} · {campaignDays(c.startDate, c.endDate)} dias
                        </span>
                        {c.city ? (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="size-3.5" aria-hidden /> {cityName(c.city)} + {c.radiusKm} km
                          </span>
                        ) : null}
                      </p>
                      <div className="mt-3 grid grid-cols-3 gap-2 border-t border-line pt-3 text-sm">
                        <div>
                          <p className="text-xs text-ink-2">{c.investmentIsEstimate ? "Previsto" : "Investido"}</p>
                          <p className="font-medium tabular-nums">{formatBRL(c.summary.investmentCents)}</p>
                        </div>
                        <div>
                          <p className="text-xs text-ink-2">Vendas</p>
                          <p className="font-medium tabular-nums">
                            {c.summary.salesCount ? formatBRL(c.summary.soldCents) : "—"}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-ink-2">Retorno</p>
                          <p className={cn("font-semibold tabular-nums", c.summary.netCents < 0 && "text-critical-ink")}>
                            {c.summary.salesCount ? formatBRL(c.summary.netCents) : "—"}
                          </p>
                        </div>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <Card>
              <EmptyState
                icon={Megaphone}
                title="Crie sua primeira campanha"
                description="Escolha a peça, a região e quanto quer investir. O app monta o texto e mostra o passo a passo para turbinar no Instagram, e depois conta quantas vendas e clientes vieram dele."
                action={
                  <Link href="/campanhas/nova" className={buttonClass()}>
                    <Plus /> Nova campanha
                  </Link>
                }
              />
            </Card>
          )}
        </div>

        <div className="min-w-0 space-y-4">
          <Card>
            <CardHeader title="Próximas datas para vender" description="Comece a anunciar umas 3 semanas antes." />
            <CardContent>
              <ul className="divide-y divide-line">
                {dates.map((d) => (
                  <li key={d.key} className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                    <div className="min-w-0">
                      <p className="flex items-center gap-1.5 text-sm font-medium text-ink">
                        <CalendarHeart className="size-4 shrink-0 text-ink-2" aria-hidden /> {d.name}
                      </p>
                      <p className="text-xs text-ink-2">
                        {formatDateBR(d.date)} · {d.startBy > today ? `anuncie a partir de ${formatDateShort(d.startBy)}` : "já é hora de anunciar"}
                      </p>
                    </div>
                    <Link href={`/campanhas/nova?data=${d.key}`} className={buttonClass({ variant: "secondary", size: "sm" })}>
                      Criar
                    </Link>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader title="Dicas para vender na sua região" />
            <CardContent>
              <ul className="space-y-2.5 text-sm text-ink-2">
                {TIPS.map((tip) => (
                  <li key={tip} className="flex gap-2">
                    <Lightbulb className="mt-0.5 size-4 shrink-0 text-ink-2" aria-hidden />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
