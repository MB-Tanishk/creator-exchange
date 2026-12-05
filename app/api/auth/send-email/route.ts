import { jsonResponse } from "@/lib/http/member-api";
import { dispatchSupabaseSendEmailHook } from "@/lib/integrations/supermailbox-auth-hook";

export async function POST(request: Request) {
  const result = await dispatchSupabaseSendEmailHook(request);
  if (!result.ok) {
    if (result.status >= 500) {
      console.warn("Auth email hook failed", { reason: result.error, providerStatus: result.providerStatus });
    }
    return jsonResponse({ error: { http_code: result.status, message: result.error } }, result.status);
  }
  return jsonResponse({});
}
