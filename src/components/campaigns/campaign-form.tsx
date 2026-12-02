"use client";

import { MapPin, Plus, Sparkles, Target, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Field, FormError, Input, Select, Textarea } from "@/components/ui/field";
import { MoneyInput } from "@/components/ui/money-input";
import { IntegerInput } from "@/components/ui/number-input";
import { KeyValue } from "@/components/ui/page";
import { CAMPAIGN_GOALS, CAMPAIGN_GOAL_HINT, CAMPAIGN_GOAL_LABEL, type CampaignGoal } from "@/lib/constants";
import { addDays, formatDateBR, isValidISODate } from "@/lib/dates";
import { breakEvenPieces, buildCaptions, campaignDays, cityName, suggestInterests } from "@/lib/domain/campaigns";
import { formatBRL } from "@/lib/money";
import { cn, formatPhone } from "@/lib/utils";
import { saveCampaignAction } from "@/server/actions/campaigns";

export type CampaignProductOption = {
  id: number;
  name: string;
  category: string | null;
  priceCents: number;
  costCents: number;
};

export type CampaignFormInitial = {
  id: number;
  name: string;
  productId: number | null;
  goal: CampaignGoal;
  city: string | null;
  radiusKm: number;
  ageMin: number;
  ageMax: number;
  interests: string | null;
  dailyBudgetCents: number;
  startDate: string;
  endDate: string;
  caption: string | null;
  notes: string | null;
};

const RADIUS_OPTIONS = [3, 5, 10, 15, 20, 30, 50, 80];

export function CampaignForm({
  products,
  business,
  today,
  initial,
  preset,
}: {
  products: CampaignProductOption[];
  business: { city: string; whatsapp: string; instagram: string };
  today: string;
  initial?: CampaignFormInitial;
  /** Valores iniciais vindos de um atalho (data comemorativa ou produto). */
  preset?: { name?: string; productId?: number | null; startDate?: string; days?: number };
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const [productId, setProductId] = useState<number | null>(initial?.productId ?? preset?.productId ?? null);
  const product = products.find((p) => p.id === productId) ?? null;
  const [name, setName] = useState(initial?.name ?? preset?.name ?? "");
  const [goal, setGoal] = useState<CampaignGoal>(initial?.goal ?? "mensagens");

  const [city, setCity] = useState(initial?.city ?? business.city);
  const [radiusKm, setRadiusKm] = useState(initial?.radiusKm ?? 15);
  const [ageMin, setAgeMin] = useState(initial?.ageMin ?? 18);
  const [ageMax, setAgeMax] = useState(initial?.ageMax ?? 65);
  const suggestions = suggestInterests(product?.category, product?.name);
  const [interests, setInterests] = useState<string[]>(
    initial?.interests ? initial.interests.split(",").map((s) => s.trim()).filter(Boolean) : suggestions,
  );
  const [interestsTouched, setInterestsTouched] = useState(Boolean(initial));
  const [newInterest, setNewInterest] = useState("");

  const [daily, setDaily] = useState(initial?.dailyBudgetCents ?? 1000);
  const [startDate, setStartDate] = useState(initial?.startDate ?? preset?.startDate ?? today);
  const [days, setDays] = useState(initial ? campaignDays(initial.startDate, initial.endDate) : (preset?.days ?? 7));
  const validStart = isValidISODate(startDate);
  const endDate = validStart ? addDays(startDate, days - 1) : startDate;
  const total = daily * days;

  const captions = buildCaptions({
    productName: product?.name ?? null,
    priceCents: product?.priceCents ?? null,
    category: product?.category ?? null,
    city,
    goal,
    whatsapp: business.whatsapp ? formatPhone(business.whatsapp) : null,
    instagram: business.instagram || null,
  });
  const [variant, setVariant] = useState(0);
  // null = usa a sugestão escolhida (atualiza sozinha); texto = editado por você.
  const [customCaption, setCustomCaption] = useState<string | null>(initial?.caption ?? null);
  const caption = customCaption ?? captions[variant];

  const unitProfit = product && product.costCents > 0 ? product.priceCents - product.costCents : null;
  const pieces = unitProfit != null ? breakEvenPieces(total, unitProfit) : null;
  const shownInterests = [...new Set([...interests, ...suggestions])];

  function chooseProduct(id: number | null) {
    setProductId(id);
    const next = products.find((p) => p.id === id) ?? null;
    if (!interestsTouched) setInterests(suggestInterests(next?.category, next?.name));
    if (!name.trim() || name === autoName(product?.name)) setName(autoName(next?.name));
  }

  function toggleInterest(value: string) {
    setInterestsTouched(true);
    setInterests((list) => (list.includes(value) ? list.filter((i) => i !== value) : [...list, value]));
  }

  function addInterest() {
    const value = newInterest.trim();
    if (!value) return;
    setInterestsTouched(true);
    setInterests((list) => (list.includes(value) ? list : [...list, value]));
    setNewInterest("");
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!validStart) return setError("Escolha a data de início.");
    startTransition(async () => {
      const result = await saveCampaignAction(initial?.id ?? null, {
        name: name.trim() || autoName(product?.name),
        productId,
        goal,
        city: city.trim() || null,
        radiusKm,
        ageMin,
        ageMax,
        interests: interests.join(", ") || null,
        dailyBudgetCents: daily,
        startDate,
        endDate,
        caption,
        notes: initial?.notes ?? null,
      });
      if (!result.ok) return setError(result.error);
      toast.success(initial ? "Campanha atualizada" : "Campanha criada", {
        description: initial ? undefined : "Agora siga o passo a passo para turbinar no Instagram.",
      });
      router.push(`/campanhas/${result.data.id}`);
    });
  }

  return (
    <form onSubmit={submit} className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_320px] xl:items-start">
      <div className="min-w-0 space-y-4">
        {/* 1. O que divulgar */}
        <Card>
          <CardHeader title="1. O que divulgar" description="Escolha a peça do catálogo que vai aparecer no anúncio." />
          <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Produto" htmlFor="c-product">
              <Select
                id="c-product"
                value={productId ?? ""}
                onChange={(e) => chooseProduct(e.target.value ? Number(e.target.value) : null)}
              >
                <option value="">Vários produtos / a loja toda</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} · {formatBRL(p.priceCents)}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Nome da campanha" htmlFor="c-name" hint="Só para você reconhecer depois.">
              <Input
                id="c-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={autoName(product?.name)}
                maxLength={120}
              />
            </Field>
          </CardContent>
        </Card>

        {/* 2. Objetivo */}
        <Card>
          <CardHeader title="2. Objetivo" description="O que você quer que as pessoas façam ao ver o anúncio." />
          <CardContent>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3" role="radiogroup" aria-label="Objetivo">
              {CAMPAIGN_GOALS.map((g) => (
                <button
                  key={g}
                  type="button"
                  role="radio"
                  aria-checked={goal === g}
                  onClick={() => setGoal(g)}
                  className={cn(
                    "rounded-xl border p-3 text-left transition-colors",
                    goal === g ? "border-accent bg-accent-soft" : "border-line-strong hover:bg-hover",
                  )}
                >
                  <span className="flex items-center gap-2 text-sm font-medium text-ink">
                    <Target className="size-4 shrink-0" aria-hidden />
                    {CAMPAIGN_GOAL_LABEL[g]}
                  </span>
                  <span className="mt-1 block text-xs text-ink-2">{CAMPAIGN_GOAL_HINT[g]}</span>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* 3. Público */}
        <Card>
          <CardHeader title="3. Público na sua região" description="Quem vai ver o anúncio. Perto de você vende mais (entrega ou retirada fácil)." />
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Field label="Cidade" htmlFor="c-city" className="col-span-2">
                <Input id="c-city" value={city} onChange={(e) => setCity(e.target.value)} placeholder="Ex.: Campinas, SP" maxLength={80} />
              </Field>
              <Field label="Raio" htmlFor="c-radius" className="col-span-2 sm:col-span-2">
                <Select id="c-radius" value={radiusKm} onChange={(e) => setRadiusKm(Number(e.target.value))}>
                  {RADIUS_OPTIONS.map((km) => (
                    <option key={km} value={km}>
                      {km} km ao redor
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Idade mínima" htmlFor="c-age-min">
                <IntegerInput id="c-age-min" value={ageMin} onValueChange={setAgeMin} min={13} max={65} suffix="anos" />
              </Field>
              <Field label="Idade máxima" htmlFor="c-age-max" hint="65 = 65 ou mais.">
                <IntegerInput id="c-age-max" value={ageMax} onValueChange={setAgeMax} min={13} max={65} suffix="anos" />
              </Field>
            </div>
            <div>
              <p className="mb-1.5 text-sm font-medium text-ink">Interesses</p>
              <p className="mb-2 text-xs text-ink-2">Toque para ligar ou desligar. No Instagram, procure por esses nomes (ele sugere parecidos).</p>
              <div className="flex flex-wrap gap-2">
                {shownInterests.map((interest) => {
                  const on = interests.includes(interest);
                  return (
                    <button
                      key={interest}
                      type="button"
                      aria-pressed={on}
                      onClick={() => toggleInterest(interest)}
                      className={cn(
                        "inline-flex h-8 items-center gap-1 rounded-full border px-3 text-sm transition-colors",
                        on ? "border-accent bg-accent-soft font-medium text-accent-ink" : "border-line-strong text-ink-2 hover:bg-hover",
                      )}
                    >
                      {on ? <X className="size-3.5" aria-hidden /> : <Plus className="size-3.5" aria-hidden />}
                      {interest}
                    </button>
                  );
                })}
              </div>
              <div className="mt-2 flex max-w-sm gap-2">
                <Input
                  aria-label="Novo interesse"
                  value={newInterest}
                  onChange={(e) => setNewInterest(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addInterest();
                    }
                  }}
                  placeholder="Outro interesse"
                  maxLength={40}
                />
                <Button variant="secondary" onClick={addInterest}>
                  Adicionar
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 4. Orçamento */}
        <Card>
          <CardHeader title="4. Orçamento e duração" description="Comece pequeno: R$ 10 por dia durante 5 a 7 dias já mostra se funciona." />
          <CardContent className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Field label="Por dia" htmlFor="c-daily">
              <MoneyInput id="c-daily" value={daily} onValueChange={setDaily} />
            </Field>
            <Field label="Dias" htmlFor="c-days">
              <IntegerInput id="c-days" value={days} onValueChange={setDays} min={1} max={365} suffix="dias" />
            </Field>
            <Field label="Começa em" htmlFor="c-start" className="col-span-2 sm:col-span-1" hint={validStart ? `Termina em ${formatDateBR(endDate)}.` : undefined}>
              <Input id="c-start" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required />
            </Field>
          </CardContent>
        </Card>

        {/* 5. Texto */}
        <Card>
          <CardHeader
            title="5. Texto da publicação"
            description="Escolha uma sugestão e ajuste do seu jeito. Ela usa o produto, a cidade e seus contatos."
          />
          <CardContent className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {["Oferta", "Presente", "Agenda aberta"].map((label, i) => (
                <Button
                  key={label}
                  variant={customCaption === null && variant === i ? "primary" : "secondary"}
                  size="sm"
                  onClick={() => {
                    setVariant(i);
                    setCustomCaption(null);
                  }}
                >
                  <Sparkles /> {label}
                </Button>
              ))}
            </div>
            <Textarea
              aria-label="Legenda"
              value={caption}
              onChange={(e) => setCustomCaption(e.target.value)}
              maxLength={2200}
              className="min-h-56 font-normal"
            />
            <p className="text-xs text-ink-2">
              {caption.length}/2.200 caracteres.
              {!business.whatsapp || !business.instagram ? (
                <>
                  {" "}
                  Cadastre seu WhatsApp e seu @ em{" "}
                  <Link href="/configuracoes" className="font-medium text-accent-ink hover:underline">
                    Configurações
                  </Link>{" "}
                  para eles entrarem no texto.
                </>
              ) : null}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Resumo */}
      <aside className="xl:sticky xl:top-6">
        <Card>
          <CardHeader title="Resumo" />
          <CardContent className="space-y-1">
            <KeyValue label="Objetivo" value={CAMPAIGN_GOAL_LABEL[goal]} />
            <KeyValue
              label="Região"
              value={
                <span className="inline-flex items-center gap-1">
                  <MapPin className="size-3.5" aria-hidden />
                  {cityName(city) ?? "—"} + {radiusKm} km
                </span>
              }
            />
            <KeyValue label="Idade" value={`${ageMin} a ${ageMax}${ageMax === 65 ? "+" : ""} anos`} />
            <KeyValue label="Período" value={validStart ? `${formatDateBR(startDate)} a ${formatDateBR(endDate)}` : "—"} />
            <div className="mt-2 border-t border-line pt-3">
              <p className="text-sm text-ink-2">Investimento previsto</p>
              <p className="text-3xl font-semibold tracking-tight text-ink tabular-nums">{formatBRL(total)}</p>
              <p className="text-xs text-ink-2">
                {formatBRL(daily)} por dia × {days} {days === 1 ? "dia" : "dias"}
              </p>
            </div>
            <div className="mt-3 rounded-xl bg-hover px-3 py-2.5 text-sm text-ink-2">
              {product && pieces != null ? (
                <>
                  Para o anúncio se pagar, venda{" "}
                  <strong className="text-ink">
                    {pieces} {pieces === 1 ? "peça" : "peças"}
                  </strong>{" "}
                  de {product.name} (lucro de {formatBRL(unitProfit!)} por peça, pelo custo do catálogo).
                </>
              ) : product ? (
                <>
                  Cadastre o custo de {product.name} (use a{" "}
                  <Link href={`/calculadora?produto=${product.id}`} className="font-medium text-accent-ink hover:underline">
                    Calculadora
                  </Link>
                  ) para ver quantas vendas pagam o anúncio.
                </>
              ) : (
                "Escolha um produto para ver quantas vendas pagam o anúncio."
              )}
            </div>
            <div className="pt-3">
              <FormError message={error} />
              <Button type="submit" size="lg" className="mt-2 w-full" disabled={pending || daily <= 0}>
                {pending ? "Salvando…" : initial ? "Salvar alterações" : "Criar campanha"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </aside>
    </form>
  );
}

function autoName(productName: string | null | undefined): string {
  return productName ? `Divulgar ${productName}` : "Divulgar a loja";
}
