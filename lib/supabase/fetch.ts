const emailHookEndpoints = new Set(["/auth/v1/otp", "/auth/v1/signup", "/auth/v1/recover", "/auth/v1/resend"]);

export function fetchSupabase(input: RequestInfo | URL, init?: RequestInit) {
  const url = input instanceof Request ? input.url : String(input);
  const pathname = new URL(url).pathname;
  if (!pathname.startsWith("/auth/v1/")) return fetch(input, init);

  const timeoutMs = emailHookEndpoints.has(pathname) ? 10000 : 4500;
  const timeout = AbortSignal.timeout(timeoutMs);
  const existing = init?.signal ?? (input instanceof Request ? input.signal : undefined);
  return fetch(input, { ...init, signal: existing ? AbortSignal.any([existing, timeout]) : timeout });
}
