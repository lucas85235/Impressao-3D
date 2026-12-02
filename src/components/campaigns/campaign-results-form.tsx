"use client";

import { CircleCheck, Receipt } from "lucide-react";
import Link from "next/link";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field, FormError } from "@/components/ui/field";
import { MoneyInput } from "@/components/ui/money-input";
import { IntegerInput } from "@/components/ui/number-input";
import { formatBRL } from "@/lib/money";
import { registerCampaignExpenseAction, saveCampaignResultsAction } from "@/server/actions/campaigns";

export function CampaignResultsForm({
  campaignId,
  initial,
  plannedCents,
  resultLabel,
  expenseLinked,
  expenseMonth,
}: {
  campaignId: number;
  initial: { spentCents: number | null; reach: number | null; results: number | null };
  plannedCents: number;
  resultLabel: string;
  expenseLinked: boolean;
  expenseMonth: string;
}) {
  const [spent, setSpent] = useState(initial.spentCents ?? 0);
  const [reach, setReach] = useState(initial.reach ?? 0);
  const [results, setResults] = useState(initial.results ?? 0);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function save(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const result = await saveCampaignResultsAction(campaignId, {
        spentCents: spent > 0 ? spent : null,
        reach: reach > 0 ? reach : null,
        results: results > 0 ? results : null,
      });
      if (!result.ok) return setError(result.error);
      toast.success("Números salvos");
    });
  }

  function registerExpense() {
    startTransition(async () => {
      const result = await registerCampaignExpenseAction(campaignId);
      if (!result.ok) return void toast.error(result.error);
      toast.success(expenseLinked ? "Gasto atualizado" : "Lançado em Gastos", {
        description: "Categoria Marketing e anúncios. Já conta no lucro do mês.",
      });
    });
  }

  return (
    <div className="space-y-4">
      <form onSubmit={save} className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <Field
            label="Quanto o Instagram cobrou"
            htmlFor="cr-spent"
            className="col-span-2"
            hint={spent > 0 ? undefined : `Vazio: usa o previsto (${formatBRL(plannedCents)}).`}
          >
            <MoneyInput id="cr-spent" value={spent} onValueChange={setSpent} />
          </Field>
          <Field label="Alcance" htmlFor="cr-reach" hint="Pessoas que viram.">
            <IntegerInput id="cr-reach" value={reach} onValueChange={setReach} max={1_000_000_000} />
          </Field>
          <Field label={resultLabel} htmlFor="cr-results">
            <IntegerInput id="cr-results" value={results} onValueChange={setResults} max={1_000_000_000} />
          </Field>
        </div>
        <FormError message={error} />
        <Button type="submit" variant="secondary" className="w-full" disabled={pending}>
          {pending ? "Salvando…" : "Salvar números"}
        </Button>
      </form>

      <div className="border-t border-line pt-4">
        {expenseLinked ? (
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span className="inline-flex items-center gap-1.5 text-ink-2">
              <CircleCheck className="size-4 text-good-ink" aria-hidden /> Lançado em Gastos
            </span>
            <div className="flex gap-2">
              <Link href={`/gastos?mes=${expenseMonth}`} className="font-medium text-accent-ink hover:underline">
                Ver
              </Link>
              <button type="button" onClick={registerExpense} disabled={pending} className="font-medium text-accent-ink hover:underline">
                Atualizar valor
              </button>
            </div>
          </div>
        ) : (
          <>
            <Button className="w-full" onClick={registerExpense} disabled={pending}>
              <Receipt /> Lançar em Gastos
            </Button>
            <p className="mt-1.5 text-xs text-ink-2">
              Registra {formatBRL(initial.spentCents ?? plannedCents)} em “Marketing e anúncios”, para o anúncio entrar no lucro do mês.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
