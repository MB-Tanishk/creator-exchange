import { randomBytes } from "node:crypto";
import { jsonResponse } from "@/lib/http/member-api";
import { readMetaSignedRequest } from "@/lib/integrations/meta-signed-request";
import { getAppOrigin } from "@/lib/supabase/config";

export async function POST(request: Request) {
  const result = await readMetaSignedRequest(request);
  if (!result.ok) {
    return jsonResponse({ error: result.error }, result.status);
  }

  const confirmationCode = `del_${randomBytes(10).toString("hex")}`;
  const origin = getAppOrigin()?.origin ?? new URL(request.url).origin;
  const statusUrl = new URL("/data-deletion", origin);
  statusUrl.searchParams.set("code", confirmationCode);

  // Meta OAuth token storage is not yet active; no provider credentials are stored today.
  return jsonResponse({
    url: statusUrl.href,
    confirmation_code: confirmationCode,
  });
}
