import { languages, niches, readChoice } from "@/lib/campaigns/listings";
import type { createSupabaseClient } from "@/lib/supabase/server";

type Client = NonNullable<Awaited<ReturnType<typeof createSupabaseClient>>>;

export function profileValues(input: Record<string, unknown>) {
  const display_name = typeof input.display_name === "string" ? input.display_name.trim() : "";
  const niche = readChoice(niches, input.niche);
  const language = readChoice(languages, input.language);
  if (!display_name || display_name.length > 80 || !niche || !language || typeof input.is_public !== "boolean") {
    return null;
  }
  return { display_name, niche, language, is_public: input.is_public };
}

export async function saveCreatorProfile(client: Client, memberId: string, values: NonNullable<ReturnType<typeof profileValues>>) {
  const updated = await client.from("creator_profiles").update(values).eq("user_id", memberId)
    .select("display_name, niche, language, is_public").maybeSingle();
  if (updated.error || updated.data) return updated;

  const inserted = await client.from("creator_profiles").insert(values)
    .select("display_name, niche, language, is_public").single();
  if (inserted.error?.code !== "23505") return inserted;

  // The first profile save may race another tab.
  return client.from("creator_profiles").update(values).eq("user_id", memberId)
    .select("display_name, niche, language, is_public").single();
}
