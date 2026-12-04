import type { CookieOptionsWithName } from "@supabase/ssr";

export function getSupabaseConfig() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  return url && key ? { url, key } : null;
}

export function isLoopback(hostname: string) {
  return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "[::1]";
}

export function getAppOrigin() {
  const value = process.env.APP_ORIGIN;
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.username || url.password) return null;
    return url.protocol === "https:" || (url.protocol === "http:" && isLoopback(url.hostname))
      ? url : null;
  } catch {
    return null;
  }
}

export function getAuthCookieOptions(supabaseUrl: string): CookieOptionsWithName {
  const provider = new URL(supabaseUrl);
  const name = isLoopback(provider.hostname) && provider.port && provider.port !== "54321"
    ? `creator-exchange-auth-${provider.port}`
    : undefined;
  return {
    name,
    httpOnly: true,
    secure: getAppOrigin()?.protocol === "https:",
    sameSite: "lax",
    path: "/",
  };
}
