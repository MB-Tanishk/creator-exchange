import { jsonResponse } from "@/lib/http/member-api";
import { readMetaSignedRequest } from "@/lib/integrations/meta-signed-request";

export async function POST(request: Request) {
  const result = await readMetaSignedRequest(request);
  if (!result.ok) {
    return jsonResponse({ error: result.error }, result.status);
  }

  // Meta OAuth token storage is not yet active; future Phase 4 connection revocation attaches here.
  return jsonResponse({ ok: true });
}
