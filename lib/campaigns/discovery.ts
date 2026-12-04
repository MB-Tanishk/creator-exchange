import { languages, niches, platforms, readChoice } from "@/lib/campaigns/listings";
import type { createSupabaseClient } from "@/lib/supabase/server";

type Client = NonNullable<Awaited<ReturnType<typeof createSupabaseClient>>>;

export function discoveryFilters(input: { platform?: string; niche?: string; language?: string; before?: string }) {
  const platform = readChoice(platforms, input.platform);
  const niche = readChoice(niches, input.niche);
  const language = readChoice(languages, input.language);
  const match = typeof input.before === "string"
    ? /^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,6})?(?:Z|\+00:00))~([a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12})$/.exec(input.before)
    : null;
  const cursor = match && Number.isFinite(Date.parse(match[1])) ? { timestamp: match[1], id: match[2] } : null;
  const invalid = !!((input.platform && !platform) || (input.niche && !niche) || (input.language && !language) || (input.before && !cursor));
  return { platform, niche, language, cursor, invalid };
}

export async function readDiscovery(client: Client, memberId: string, filters: ReturnType<typeof discoveryFilters>) {
  let query = client.from("campaigns").select("title, canonical_url, platform, id, owner_id, created_at, niche, language")
    .eq("state", "active").neq("owner_id", memberId)
    .order("created_at", { ascending: false }).order("id", { ascending: false });
  if (filters.platform) query = query.eq("platform", filters.platform);
  if (filters.niche) query = query.eq("niche", filters.niche);
  if (filters.language) query = query.eq("language", filters.language);
  if (filters.cursor) {
    const { timestamp, id } = filters.cursor;
    query = query.or(`created_at.lt.${timestamp},and(created_at.eq.${timestamp},id.lt.${id})`);
  }

  const { data, error } = await query.limit(21);
  if (error) return { error, posts: [], next: null };
  const page = data.slice(0, 20);
  const profiles = page.length
    ? await client.from("creator_profiles").select("user_id, display_name").in("user_id", [...new Set(page.map((post) => post.owner_id))])
    : null;
  const names = new Map(profiles?.data?.map(({ user_id, display_name }) => [user_id, display_name]));
  const last = page.at(-1);
  return {
    error: null,
    next: last && data.length > page.length ? `${last.created_at}~${last.id}` : null,
    posts: page.map(({ owner_id, ...post }) => ({ ...post, creator_name: names.get(owner_id) ?? null })),
  };
}
