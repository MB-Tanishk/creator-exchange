import { languages, niches, readChoice } from "@/lib/campaigns/listings";
import type { createSupabaseClient } from "@/lib/supabase/server";

type Client = NonNullable<Awaited<ReturnType<typeof createSupabaseClient>>>;

export function normalizePhoneNumber(input: unknown) {
  if (typeof input !== "string") return null;
  const trimmed = input.trim();
  if (!trimmed) return null;
  const compact = trimmed.replace(/[\s()-]+/g, "");
  if (!/^\+?[0-9]{10,15}$/.test(compact)) return null;
  return compact.startsWith("+") ? compact : compact.length === 10 ? `+91${compact}` : `+${compact}`;
}

export function profileValues(input: Record<string, unknown>) {
  const display_name = typeof input.display_name === "string" ? input.display_name.trim() : "";
  const niche = readChoice(niches, input.niche);
  const language = readChoice(languages, input.language);
  if (!display_name || display_name.length > 80 || !niche || !language || typeof input.is_public !== "boolean") {
    return null;
  }
  return { display_name, niche, language, is_public: input.is_public };
}

export function signupProfileValues(input: Record<string, unknown>) {
  const profile = profileValues(input);
  const phone_number = normalizePhoneNumber(input.phone_number);
  if (!profile || !phone_number) return null;
  return { ...profile, phone_number };
}

export function readUserMetadataProfile(metadata: Record<string, unknown> | undefined) {
  if (!metadata) return { displayName: "", phoneNumber: "", niche: "", language: "", isPublic: false };
  const displayName = typeof metadata.display_name === "string" ? metadata.display_name.trim().slice(0, 80) : "";
  const phoneNumber = typeof metadata.phone_number === "string" ? metadata.phone_number.trim().slice(0, 20) : "";
  const niche = readChoice(niches, metadata.niche) ?? "";
  const language = readChoice(languages, metadata.language) ?? "";
  const isPublic = typeof metadata.is_public === "boolean" ? metadata.is_public : false;
  return { displayName, phoneNumber, niche, language, isPublic };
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
