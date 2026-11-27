import type { Metadata } from "next";
import { CostCalculator } from "@/components/calculator/cost-calculator";
import { PageHeader } from "@/components/ui/page";
import { requireUser } from "@/server/auth";
import { getProduct, listProductOptions } from "@/server/queries/catalog";
import { getSettings } from "@/server/settings";
import { parseId } from "@/server/validation";

export const metadata: Metadata = { title: "Calculadora de custo" };

export default async function CalculatorPage({ searchParams }: { searchParams: Promise<{ produto?: string }> }) {
  await requireUser();
  const productId = parseId((await searchParams).produto);
  const [settings, products, product] = await Promise.all([
    getSettings(),
    listProductOptions(),
    productId ? getProduct(productId) : null,
  ]);

  return (
    <>
      <PageHeader
        back={product ? { href: "/produtos", label: "Produtos" } : undefined}
        title="Calculadora de custo"
        description={
          product
            ? `Calculando “${product.name}”: ajuste os números e salve para atualizar o produto.`
            : "Quanto custa imprimir cada peça e por quanto vender."
        }
      />
      <CostCalculator
        key={product?.id ?? "novo"}
        defaults={settings.calculator}
        products={products.map(({ id, name }) => ({ id, name }))}
        product={
          product
            ? {
                id: product.id,
                name: product.name,
                priceCents: product.priceCents,
                filamentGrams: product.filamentGrams,
                printMinutes: product.printMinutes,
              }
            : null
        }
      />
    </>
  );
}
