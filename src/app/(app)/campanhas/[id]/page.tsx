import { MapPin, Pencil, Plus, Trash, UserPlus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { CampaignResultsForm } from "@/components/campaigns/campaign-results-form";
import { CampaignStatusChip } from "@/components/campaigns/campaign-status";
import { CopyButton } from "@/components/campaigns/copy-button";
import { buttonClass } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ConfirmButton } from "@/components/ui/confirm";
import { KeyValue, PageHeader } from "@/components/ui/page";
import { Chip } from "@/components/ui/status";
import { CAMPAIGN_GOAL_LABEL, CAMPAIGN_RESULT_LABEL, CAMPAIGN_RESULT_UNIT } from "@/lib/constants";
import { formatDateBR, formatDateShort, todayISO } from "@/lib/dates";
import { buildQuickReply, campaignDays, cityName } from "@/lib/domain/campaigns";
import { formatBRL } from "@/lib/money";
import { cn } from "@/lib/utils";
import { deleteCampaignAction } from "@/server/actions/campaigns";
import { requireUser } from "@/server/auth";
import { getCampaignDetail } from "@/server/queries/campaigns";
import { parseId } from "@/server/validation";

export const metadata: Metadata = { title: "Campanha" };

const GOAL_TIP = {
  mensagens: "Se aparecer a opção de receber as mensagens no WhatsApp, escolha ela.",
  perfil: "Deixe o perfil caprichado: foto, bio com a cidade e destaques com as peças.",
  site: "Use o link do seu catálogo ou do WhatsApp (wa.me) com uma mensagem pronta.",
} as const;

export default async function CampaignPage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser();
  const campaignId = parseId((await params).id);
  const today = todayISO();
  const campaign = campaignId ? await getCampaignDetail(campaignId, today) : null;
  if (!campaign) notFound();

  const s = campaign.summary;
  const days = campaignDays(campaign.startDate, campaign.endDate);
  const city = cityName(campaign.city);
  const interests = campaign.interests ?? "";
  const caption = campaign.caption ?? "";
  const quickReply = buildQuickReply({
    productName: campaign.product?.name ?? null,
    priceCents: campaign.product?.priceCents ?? null,
  });
  const audience = [
    `Localização: ${city ?? "sua cidade"} + ${campaign.radiusKm} km`,
    `Idade: ${campaign.ageMin} a ${campaign.ageMax}${campaign.ageMax === 65 ? "+" : ""}`,
    interests ? `Interesses: ${interests}` : null,
  ].filter(Boolean);

  const steps: { title: string; detail: ReactNode; copy?: { text: string; label: string } }[] = [
    {
      title: "Publique a foto ou o vídeo da peça",
      detail: "Uma foto bem iluminada ou um Reels curto (a impressão acontecendo chama atenção). Cole a legenda da campanha.",
      copy: caption ? { text: caption, label: "Copiar legenda" } : undefined,
    },
    {
      title: "Toque em “Turbinar publicação”",
      detail: "Fica embaixo da publicação (precisa de conta profissional, que é gratuita).",
    },
    {
      title: `Objetivo: ${CAMPAIGN_GOAL_LABEL[campaign.goal]}`,
      detail: GOAL_TIP[campaign.goal],
    },
    {
      title: "Público: “Criar seu próprio”",
      detail: (
        <>
          Nome: {campaign.name}
          {audience.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </>
      ),
      copy: interests ? { text: interests, label: "Copiar interesses" } : undefined,
    },
    {
      title: "Orçamento e duração",
      detail: `${formatBRL(campaign.dailyBudgetCents)} por dia durante ${days} ${days === 1 ? "dia" : "dias"}, de ${formatDateBR(campaign.startDate)} a ${formatDateBR(campaign.endDate)}. Total de cerca de ${formatBRL(campaign.plannedCents)}.`,
    },
    {
      title: "Revise e pague no próprio Instagram",
      detail: "Pix ou cartão. O anúncio passa por uma revisão rápida antes de começar. Os nomes das opções podem variar um pouco conforme a versão do app.",
    },
    {
      title: "Responda rápido quem chamar",
      detail: "Fechou a venda? Registre marcando esta campanha, para ver o retorno aqui.",
      copy: { text: quickReply, label: "Copiar resposta" },
    },
  ];

  return (
    <>
      <PageHeader
        back={{ href: "/campanhas", label: "Campanhas" }}
        title={campaign.name}
        description={
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <CampaignStatusChip status={campaign.status} />
            <span>
              {formatDateShort(campaign.startDate)} a {formatDateShort(campaign.endDate)} · {days} {days === 1 ? "dia" : "dias"}
            </span>
            {city ? (
              <span className="inline-flex items-center gap-1">
                <MapPin className="size-3.5" aria-hidden /> {city} + {campaign.radiusKm} km
              </span>
            ) : null}
          </span>
        }
        actions={
          <>
            <Link href={`/campanhas/${campaign.id}/editar`} className={buttonClass({ variant: "secondary" })}>
              <Pencil /> Editar
            </Link>
            <ConfirmButton
              title="Excluir esta campanha?"
              description="As vendas continuam registradas (só perdem o vínculo) e o gasto lançado continua em Gastos."
              onConfirm={deleteCampaignAction.bind(null, campaign.id)}
              variant="ghost"
              size="icon"
              ariaLabel="Excluir campanha"
            >
              <Trash />
            </ConfirmButton>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="min-w-0 space-y-4 xl:col-span-2">
          <Card>
            <CardHeader title="Passo a passo no Instagram" description="Faça no app do Instagram, com estes valores." />
            <CardContent>
              <ol className="space-y-4">
                {steps.map((step, index) => (
                  <li key={step.title} className="flex gap-3">
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-accent-soft text-sm font-semibold text-accent-ink">
                      {index + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-ink">{step.title}</p>
                      <p className="mt-0.5 text-sm text-ink-2">{step.detail}</p>
                      {step.copy ? (
                        <div className="mt-2">
                          <CopyButton text={step.copy.text} label={step.copy.label} />
                        </div>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>

          <Card>
            <CardHeader
              title="Legenda"
              description="Texto da publicação."
              action={caption ? <CopyButton text={caption} /> : undefined}
            />
            <CardContent>
              {caption ? (
                <p className="rounded-xl bg-hover px-4 py-3 text-sm whitespace-pre-wrap text-ink">{caption}</p>
              ) : (
                <p className="text-sm text-ink-2">
                  Sem legenda.{" "}
                  <Link href={`/campanhas/${campaign.id}/editar`} className="font-medium text-accent-ink hover:underline">
                    Gere uma na edição
                  </Link>
                  .
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader
              title="Vendas desta campanha"
              description="Vendas em que você marcou esta campanha."
              action={
                <Link href={`/vendas/nova?campanha=${campaign.id}`} className={buttonClass({ size: "sm" })}>
                  <Plus /> Registrar venda
                </Link>
              }
            />
            <CardContent>
              {campaign.sales.length === 0 ? (
                <p className="text-sm text-ink-2">
                  Nenhuma ainda. Quando alguém comprar por causa do anúncio, registre a venda por aqui (ou marque a campanha na venda).
                </p>
              ) : (
                <ul className="divide-y divide-line">
                  {campaign.sales.map((sale) => (
                    <li key={sale.id}>
                      <Link href={`/vendas/${sale.id}`} className="flex items-center justify-between gap-3 py-2.5 hover:text-accent-ink">
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-medium text-ink">{sale.title}</span>
                          <span className="text-xs text-ink-2">
                            {formatDateBR(sale.date)}
                            {sale.customerName ? ` · ${sale.customerName}` : ""}
                          </span>
                        </span>
                        <span className="flex shrink-0 items-center gap-2">
                          {sale.newCustomer ? (
                            <Chip tone="accent" icon={UserPlus}>
                              Cliente novo
                            </Chip>
                          ) : null}
                          <span className="text-sm font-medium tabular-nums">{formatBRL(sale.totalCents)}</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="min-w-0 space-y-4">
          <Card>
            <CardContent className="space-y-3">
              <div>
                <p className="text-sm text-ink-2">Retorno da campanha</p>
                <p
                  className={cn(
                    "mt-1 text-4xl font-semibold tracking-tight tabular-nums",
                    s.salesCount && s.netCents < 0 ? "text-critical-ink" : "text-ink",
                  )}
                >
                  {s.salesCount ? formatBRL(s.netCents) : "—"}
                </p>
                <p className="mt-1 text-xs text-ink-2">Lucro das vendas (preço − custo dos itens) − anúncio.</p>
              </div>
              <div className="border-t border-line pt-2">
                <KeyValue
                  label={campaign.investmentIsEstimate ? "Anúncio (previsto)" : "Anúncio"}
                  value={formatBRL(s.investmentCents)}
                />
                <KeyValue label="Vendas" value={`${s.salesCount} · ${formatBRL(s.soldCents)}`} />
                <KeyValue label="Clientes novos" value={s.newCustomers} />
                {s.salesPerReal != null && s.salesCount ? (
                  <KeyValue label="Vendas por R$ 1 investido" value={formatBRL(Math.round(s.salesPerReal * 100))} />
                ) : null}
                {s.costPerNewCustomerCents != null ? (
                  <KeyValue label="Custo por cliente novo" value={formatBRL(s.costPerNewCustomerCents)} />
                ) : null}
                {s.costPerResultCents != null ? (
                  <KeyValue label={`Custo por ${CAMPAIGN_RESULT_UNIT[campaign.goal]}`} value={formatBRL(s.costPerResultCents)} />
                ) : null}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader title="Números do Instagram" description="Copie da tela de resultados do anúncio, durante ou no fim." />
            <CardContent>
              <CampaignResultsForm
                campaignId={campaign.id}
                initial={{ spentCents: campaign.spentCents, reach: campaign.reach, results: campaign.results }}
                plannedCents={campaign.plannedCents}
                resultLabel={CAMPAIGN_RESULT_LABEL[campaign.goal]}
                expenseLinked={campaign.expenseLinked}
                expenseMonth={campaign.startDate.slice(0, 7)}
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
