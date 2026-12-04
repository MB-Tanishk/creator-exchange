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
  const vercelFallback =
    process.env.VERCEL === "1"
      ? process.env.VERCEL_ENV === "preview" && process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : process.env.VERCEL_PROJECT_PRODUCTION_URL
          ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
          : process.env.VERCEL_URL
            ? `https://${process.env.VERCEL_URL}`
            : undefined
      : undefined;
  const value = process.env.APP_ORIGIN?.trim() || vercelFallback;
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
    ? `like-it-out-auth-${provider.port}`
    : undefined;
  return {
    name,
    httpOnly: true,
    secure: getAppOrigin()?.protocol === "https:",
    sameSite: "lax",
    path: "/",
  };
}
