import { jsonResponse } from "@/lib/http/member-api";
import { dispatchSupabaseSendEmailHook } from "@/lib/integrations/supermailbox-auth-hook";

export async function POST(request: Request) {
  const result = await dispatchSupabaseSendEmailHook(request);
  if (!result.ok) {
    return jsonResponse({ error: result.error }, result.status);
  }
  return jsonResponse({});
}
