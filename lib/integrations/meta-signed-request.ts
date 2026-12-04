import { createHmac, timingSafeEqual } from "node:crypto";

export type MetaSignedPayload = {
  userId: string;
  issuedAt: number | null;
};

type ParseResult =
  | { ok: true; payload: MetaSignedPayload }
  | { ok: false; status: 400 | 401 | 503; error: string };

function decodeBase64Url(value: string) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padding = (4 - (normalized.length % 4)) % 4;
  return Buffer.from(`${normalized}${"=".repeat(padding)}`, "base64");
}

async function extractSignedRequest(request: Request): Promise<string | null> {
  const contentType = request.headers.get("content-type")?.toLowerCase() ?? "";
  try {
    if (contentType.includes("application/json")) {
      const body = (await request.json()) as { signed_request?: unknown };
      return typeof body?.signed_request === "string" ? body.signed_request : null;
    }
    if (contentType.includes("multipart/form-data")) {
      const form = await request.formData();
      const value = form.get("signed_request");
      return typeof value === "string" ? value : null;
    }
    const text = await request.text();
    const params = new URLSearchParams(text);
    return params.get("signed_request");
  } catch {
    return null;
  }
}

/**
 * Verifies a Meta `signed_request` webhook payload using `META_APP_SECRET`.
 * Fails closed when the secret is missing or the HMAC-SHA256 signature is invalid.
 */
export async function readMetaSignedRequest(request: Request): Promise<ParseResult> {
  const secret = process.env.META_APP_SECRET?.trim();
  if (!secret) {
    return { ok: false, status: 503, error: "meta_app_unconfigured" };
  }

  const raw = await extractSignedRequest(request);
  if (!raw) {
    return { ok: false, status: 400, error: "missing_signed_request" };
  }

  const parts = raw.split(".");
  if (parts.length !== 2 || !parts[0] || !parts[1]) {
    return { ok: false, status: 400, error: "malformed_signed_request" };
  }

  const [encodedSig, encodedPayload] = parts;
  let signature: Buffer;
  let parsed: Record<string, unknown>;
  try {
    signature = decodeBase64Url(encodedSig);
    parsed = JSON.parse(decodeBase64Url(encodedPayload).toString("utf8")) as Record<string, unknown>;
  } catch {
    return { ok: false, status: 400, error: "malformed_signed_request" };
  }

  const expected = createHmac("sha256", secret).update(encodedPayload).digest();
  if (signature.length !== expected.length || !timingSafeEqual(signature, expected)) {
    return { ok: false, status: 401, error: "invalid_signature" };
  }

  if (typeof parsed.algorithm !== "string" || parsed.algorithm.toUpperCase() !== "HMAC-SHA256") {
    return { ok: false, status: 400, error: "unsupported_algorithm" };
  }

  const userId =
    typeof parsed.user_id === "string" || typeof parsed.user_id === "number"
      ? String(parsed.user_id).trim()
      : "";
  if (!userId) {
    return { ok: false, status: 400, error: "missing_user_id" };
  }

  const issuedAt = typeof parsed.issued_at === "number" && Number.isFinite(parsed.issued_at) ? parsed.issued_at : null;
  return { ok: true, payload: { userId, issuedAt } };
}
