export function fetchSupabase(input: RequestInfo | URL, init?: RequestInit) {
  const url = input instanceof Request ? input.url : String(input);
  if (!new URL(url).pathname.startsWith("/auth/v1/")) return fetch(input, init);

  const timeout = AbortSignal.timeout(4500);
  const existing = init?.signal ?? (input instanceof Request ? input.signal : undefined);
  return fetch(input, { ...init, signal: existing ? AbortSignal.any([existing, timeout]) : timeout });
}
