import { isAuthSessionMissingError, type AuthError } from "@supabase/supabase-js";

const rejectedSessionCodes = new Set([
  "bad_jwt",
  "refresh_token_already_used",
  "refresh_token_not_found",
  "session_expired",
  "session_not_found",
  "user_not_found",
]);

export function sessionFailure(error: AuthError) {
  if (error.code === "user_banned") return "forbidden" as const;
  if (isAuthSessionMissingError(error) || rejectedSessionCodes.has(error.code ?? "")) {
    return "unauthenticated" as const;
  }
  return "unavailable" as const;
}

export const authUnavailableHeader = "x-creator-auth-unavailable";

export function isAuthTemporarilyUnavailable(error: AuthError) {
  return !error.status || error.status >= 500 || error.status === 429 ||
    error.code === "request_timeout" || error.code === "unexpected_failure";
}
