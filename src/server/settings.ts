import "server-only";
import { sql } from "drizzle-orm";
import { cache } from "react";
import { db } from "@/db";
import { settings } from "@/db/schema";
import { DEFAULT_SETTINGS, type AppSettings } from "@/lib/settings-defaults";

export const getSettings = cache(async (): Promise<AppSettings> => {
  const rows = await db.select().from(settings);
  const out: AppSettings = { ...DEFAULT_SETTINGS };
  for (const row of rows) {
    if (!(row.key in DEFAULT_SETTINGS)) continue;
    try {
      const parsed: unknown = JSON.parse(row.value);
      const fallback = (DEFAULT_SETTINGS as Record<string, unknown>)[row.key];
      // Objetos (ex.: calculator) são mesclados com o padrão: campos novos ganham o valor padrão.
      (out as Record<string, unknown>)[row.key] =
        isPlainObject(fallback) && isPlainObject(parsed) ? { ...fallback, ...parsed } : parsed;
    } catch {
      // valor corrompido: mantém o padrão
    }
  }
  return out;
});

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export async function saveSettings(partial: Partial<AppSettings>) {
  for (const [key, value] of Object.entries(partial)) {
    if (!(key in DEFAULT_SETTINGS) || value === undefined) continue;
    const json = JSON.stringify(value);
    await db
      .insert(settings)
      .values({ key, value: json })
      .onConflictDoUpdate({ target: settings.key, set: { value: json } });
  }
}

/**
 * Grava `value` em `key` só se o valor salvo for diferente, numa única instrução (atômica).
 * Devolve true se gravou: quem recebe true "ganhou a vez" (ex.: mandar o resumo do dia uma vez só).
 */
export async function claimSetting<K extends keyof AppSettings>(key: K, value: AppSettings[K]): Promise<boolean> {
  const json = JSON.stringify(value);
  const rows = await db
    .insert(settings)
    .values({ key, value: json })
    .onConflictDoUpdate({ target: settings.key, set: { value: json }, setWhere: sql`${settings.value} <> ${json}` })
    .returning({ key: settings.key });
  return rows.length > 0;
}
