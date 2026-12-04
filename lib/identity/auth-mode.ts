export function isLocalSupabase(url: string | undefined) {
  return !!url && /^http:\/\/(localhost|127\.0\.0\.1):54321\/?$/.test(url);
}

export function isInviteOnly() {
  const mode = process.env.APP_INVITE_ONLY;
  if (mode !== undefined) return mode !== "false";
  return !isLocalSupabase(process.env.SUPABASE_URL);
}

export function isInviteToken(value: unknown): value is string {
  return typeof value === "string" && /^[A-Za-z0-9_-]{32,256}$/.test(value);
}
