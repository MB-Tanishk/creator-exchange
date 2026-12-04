import { createSupabaseClient } from "@/lib/supabase/server";

type Client = NonNullable<Awaited<ReturnType<typeof createSupabaseClient>>>;

export async function readBalance(client: Client, memberId: string) {
  return client.from("wallets").select("available").eq("user_id", memberId).single();
}

export async function readWalletHistory(client: Client, memberId: string) {
  return client.from("wallet_transactions")
    .select("id, kind, created_at, wallet_postings!inner(amount)")
    .eq("wallet_postings.account_id", memberId)
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .limit(20);
}
