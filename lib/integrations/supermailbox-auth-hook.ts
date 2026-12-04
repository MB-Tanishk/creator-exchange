import { createHmac, timingSafeEqual } from "node:crypto";
import { getAppOrigin, getSupabaseConfig } from "@/lib/supabase/config";

type EmailData = {
  token?: string;
  token_hash?: string;
  redirect_to?: string;
  email_action_type?: string;
  site_url?: string;
};

type HookPayload = {
  user?: {
    id?: string;
    email?: string;
  };
  email_data?: EmailData;
};

export type SupermailboxMode = "transactional" | "manual";

type HookConfig = {
  mode: SupermailboxMode;
  hookSecret: Buffer;
  supermailboxBaseUrl: string;
  supermailboxKey: string;
  authTemplateKey: string;
  magicLinkTemplateKey: string;
  inviteTemplateKey: string;
  supabaseUrl: string;
  appOrigin: string;
};

const MAX_WEBHOOK_AGE_SECONDS = 300;

const copyByAction: Record<string, { heading: string; message: string; buttonText: string }> = {
  invite: {
    heading: "You're invited to Creator Exchange",
    message: "Open Creator Exchange and confirm your invitation to join the pilot.",
    buttonText: "Open your invitation",
  },
  magiclink: {
    heading: "Sign in to Creator Exchange",
    message: "Use the button below to finish signing in from the same browser you requested it.",
    buttonText: "Sign in to Creator Exchange",
  },
  signup: {
    heading: "Confirm your Creator Exchange account",
    message: "Verify your email address using the link below to activate your account and welcome coins.",
    buttonText: "Confirm email",
  },
  recovery: {
    heading: "Recover your Creator Exchange access",
    message: "Use the link below to sign back in to your Creator Exchange account.",
    buttonText: "Continue to Creator Exchange",
  },
  email_change: {
    heading: "Confirm your email change",
    message: "Confirm this email update for your Creator Exchange account.",
    buttonText: "Confirm new email",
  },
};

function decodeWebhookSecret(rawSecret: string): Buffer | null {
  const trimmed = rawSecret.trim();
  const withoutVersion = trimmed.startsWith("v1,") ? trimmed.slice(3) : trimmed;
  const encoded = withoutVersion.startsWith("whsec_") ? withoutVersion.slice(6) : withoutVersion;
  if (!encoded) return null;
  const decoded = Buffer.from(encoded, "base64");
  return decoded.length > 0 ? decoded : null;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function renderAuthEmailHtml(params: {
  heading: string;
  message: string;
  buttonText: string;
  actionUrl: string;
  otp: string;
}) {
  const heading = escapeHtml(params.heading);
  const message = escapeHtml(params.message);
  const buttonText = escapeHtml(params.buttonText);
  const actionUrl = escapeHtml(params.actionUrl);
  const otp = params.otp ? escapeHtml(params.otp) : "";

  return [
    '<div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:520px;margin:0 auto;padding:24px;color:#172235;line-height:1.55;">',
    `<h1 style="font-size:22px;margin:0 0 12px;">${heading}</h1>`,
    `<p style="margin:0 0 20px;color:#4b5a6d;">${message}</p>`,
    `<p style="margin:0 0 20px;"><a href="${actionUrl}" style="display:inline-block;padding:12px 20px;border-radius:999px;background:#4536b2;color:#ffffff;font-weight:700;text-decoration:none;">${buttonText}</a></p>`,
    otp ? `<p style="margin:0 0 16px;font-size:14px;color:#4b5a6d;">One-time code: <strong style="color:#172235;">${otp}</strong></p>` : "",
    `<p style="margin:0;font-size:12px;color:#4b5a6d;word-break:break-all;">If the button does not open, copy this link into the same browser:<br/><a href="${actionUrl}" style="color:#4536b2;">${actionUrl}</a></p>`,
    "</div>",
  ].join("");
}

function readHookConfig(): HookConfig | null {
  const rawSecret = process.env.SUPABASE_SEND_EMAIL_HOOK_SECRET;
  const rawBaseUrl = process.env.SUPERMAILBOX_BASE_URL;
  const apiKey = process.env.SUPERMAILBOX_API_KEY?.trim() || "";
  const adminKey = process.env.SUPERMAILBOX_ADMIN_API_KEY?.trim() || "";
  const explicitMode = process.env.SUPERMAILBOX_MODE?.trim().toLowerCase();
  const mode: SupermailboxMode =
    explicitMode === "manual" || (!explicitMode && !apiKey && !!adminKey) ? "manual" : "transactional";
  const supermailboxKey = mode === "manual" ? adminKey || apiKey : apiKey;
  const supabase = getSupabaseConfig();
  if (!rawSecret || !rawBaseUrl || !supermailboxKey || !supabase) return null;

  const hookSecret = decodeWebhookSecret(rawSecret);
  if (!hookSecret) return null;

  let normalizedBaseUrl: string;
  try {
    const parsed = new URL(rawBaseUrl.trim());
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
    normalizedBaseUrl = parsed.origin;
  } catch {
    return null;
  }

  const authTemplateKey = process.env.SUPERMAILBOX_AUTH_TEMPLATE_KEY?.trim() || "LikeItOut";
  const magicLinkTemplateKey = process.env.SUPERMAILBOX_MAGIC_LINK_TEMPLATE_KEY?.trim() || authTemplateKey;
  const inviteTemplateKey = process.env.SUPERMAILBOX_INVITE_TEMPLATE_KEY?.trim() || authTemplateKey;
  const appOrigin = getAppOrigin()?.origin ?? "";

  return {
    mode,
    hookSecret,
    supermailboxBaseUrl: normalizedBaseUrl,
    supermailboxKey,
    authTemplateKey,
    magicLinkTemplateKey,
    inviteTemplateKey,
    supabaseUrl: new URL(supabase.url).origin,
    appOrigin,
  };
}

/**
 * Verifies a Standard Webhooks signature sent by Supabase Auth Hooks.
 */
export function verifyStandardWebhookSignature(
  headers: Headers,
  rawBody: string,
  secret: Buffer,
  nowSeconds = Math.floor(Date.now() / 1000),
): boolean {
  const webhookId = headers.get("webhook-id")?.trim();
  const timestampRaw = headers.get("webhook-timestamp")?.trim();
  const signatureHeader = headers.get("webhook-signature")?.trim();
  if (!webhookId || !timestampRaw || !signatureHeader) return false;

  const timestamp = Number(timestampRaw);
  if (!Number.isInteger(timestamp) || Math.abs(nowSeconds - timestamp) > MAX_WEBHOOK_AGE_SECONDS) {
    return false;
  }

  const expected = createHmac("sha256", secret)
    .update(`${webhookId}.${timestampRaw}.${rawBody}`)
    .digest();

  for (const candidate of signatureHeader.split(/\s+/)) {
    const [version, encodedSig] = candidate.split(",", 2);
    if (version !== "v1" || !encodedSig) continue;
    const provided = Buffer.from(encodedSig, "base64");
    if (provided.length === expected.length && timingSafeEqual(provided, expected)) {
      return true;
    }
  }
  return false;
}

/**
 * Builds the verification URL and SupermailBox request body (transactional or manual)
 * from a Supabase Send Email Hook event.
 */
export function buildSupermailboxAuthRequest(
  event: HookPayload,
  webhookId: string,
  config: Pick<
    HookConfig,
    "mode" | "authTemplateKey" | "magicLinkTemplateKey" | "inviteTemplateKey" | "supabaseUrl" | "appOrigin"
  >,
) {
  const email = event.user?.email?.trim();
  const data = event.email_data;
  const tokenHash = data?.token_hash?.trim();
  const actionType = data?.email_action_type?.trim() || "magiclink";
  if (!email || !tokenHash) return null;

  const siteOrigin = config.appOrigin || data?.site_url?.trim() || "";
  let actionUrl: string;
  if (actionType === "invite") {
    if (!siteOrigin) return null;
    const inviteUrl = new URL("/auth/invite", siteOrigin);
    inviteUrl.hash = `token_hash=${encodeURIComponent(tokenHash)}`;
    actionUrl = inviteUrl.href;
  } else {
    const verifyUrl = new URL("/auth/v1/verify", config.supabaseUrl);
    verifyUrl.searchParams.set("token", tokenHash);
    verifyUrl.searchParams.set("type", actionType);
    const redirectTo = data?.redirect_to?.trim() || (siteOrigin ? `${siteOrigin}/auth/callback` : "");
    if (redirectTo) verifyUrl.searchParams.set("redirect_to", redirectTo);
    actionUrl = verifyUrl.href;
  }

  const copy = copyByAction[actionType] ?? copyByAction.magiclink;
  const templateKey =
    actionType === "invite"
      ? config.inviteTemplateKey
      : actionType === "magiclink"
        ? config.magicLinkTemplateKey
        : config.authTemplateKey;
  const otp = data?.token?.trim() ?? "";
  const firstName = email.split("@")[0] || "Creator";
  const currentYear = String(new Date().getUTCFullYear());

  if (config.mode === "manual") {
    return {
      path: "/v1/send/manual" as const,
      headerName: "x-admin-api-key" as const,
      body: {
        recipient: [email],
        recipientType: "bulk",
        subject: copy.heading,
        htmlBody: renderAuthEmailHtml({
          heading: copy.heading,
          message: copy.message,
          buttonText: copy.buttonText,
          actionUrl,
          otp,
        }),
        templateKey,
      },
    };
  }

  return {
    path: "/v1/send/transactional" as const,
    headerName: "x-api-key" as const,
    body: {
      to: email,
      templateKey,
      idempotencyKey: `supabase-auth-${webhookId}`,
      variables: {
        appName: "Creator Exchange",
        actionType,
        heading: copy.heading,
        message: copy.message,
        buttonText: copy.buttonText,
        actionUrl,
        otp,
        first_name: firstName,
        action_url: actionUrl,
        verification_url: actionUrl,
        otp_code: otp,
        company_name: "Creator Exchange",
        company_address: "India",
        current_year: currentYear,
      },
    },
  };
}

export async function dispatchSupabaseSendEmailHook(request: Request) {
  if (process.env.MAIL_ON?.trim().toLowerCase() === "false") {
    return { ok: false as const, status: 503, error: "mail_disabled" };
  }

  const config = readHookConfig();
  if (!config) {
    return { ok: false as const, status: 503, error: "email_hook_unconfigured" };
  }

  const rawBody = await request.text();
  if (!verifyStandardWebhookSignature(request.headers, rawBody, config.hookSecret)) {
    return { ok: false as const, status: 401, error: "invalid_webhook_signature" };
  }

  let parsed: HookPayload;
  try {
    parsed = JSON.parse(rawBody) as HookPayload;
  } catch {
    return { ok: false as const, status: 400, error: "invalid_payload" };
  }

  const webhookId = request.headers.get("webhook-id")?.trim() || "unknown";
  const dispatch = buildSupermailboxAuthRequest(parsed, webhookId, config);
  if (!dispatch) {
    return { ok: false as const, status: 400, error: "incomplete_email_event" };
  }

  try {
    const response = await fetch(`${config.supermailboxBaseUrl}${dispatch.path}`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        [dispatch.headerName]: config.supermailboxKey,
      },
      body: JSON.stringify(dispatch.body),
      signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) {
      return { ok: false as const, status: 502, error: "supermailbox_rejected" };
    }
    return { ok: true as const };
  } catch {
    return { ok: false as const, status: 502, error: "supermailbox_unreachable" };
  }
}
