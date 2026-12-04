import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createServer } from "node:net";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";

const dir = mkdtempSync(join(tmpdir(), "like-it-out-auth-test-"));
const project = `like-it-out-auth-${process.pid}`;
const app = `${project}-app`;
const image = "like-it-out:auth-test";
const origin = "http://localhost:55400";
const authUrl = "http://127.0.0.1:55421";
const smtpPort = 55425;
const authContainer = `supabase_auth_${project}`;
let localStackStarted = false;
const capturedEmails = [];

function startSmtpCapture() {
  const server = createServer((socket) => {
    let buffer = "";
    let inData = false;
    let rawMessage = "";
    socket.write("220 localhost ESMTP\r\n");
    socket.on("data", (chunk) => {
      buffer += chunk.toString("utf8");
      while (true) {
        if (inData) {
          const endIdx = buffer.indexOf("\r\n.\r\n");
          if (endIdx === -1) break;
          rawMessage += buffer.slice(0, endIdx);
          buffer = buffer.slice(endIdx + 5);
          inData = false;
          capturedEmails.push(rawMessage);
          rawMessage = "";
          socket.write("250 2.0.0 Ok\r\n");
          continue;
        }
        const lineIdx = buffer.indexOf("\r\n");
        if (lineIdx === -1) break;
        const line = buffer.slice(0, lineIdx);
        buffer = buffer.slice(lineIdx + 2);
        const upper = line.toUpperCase();
        if (upper.startsWith("EHLO")) socket.write("250-localhost\r\n250 AUTH PLAIN\r\n");
        else if (upper.startsWith("HELO")) socket.write("250 localhost\r\n");
        else if (upper.startsWith("AUTH")) socket.write("235 2.7.0 Authentication successful\r\n");
        else if (upper.startsWith("MAIL FROM") || upper.startsWith("RCPT TO")) socket.write("250 2.1.0 Ok\r\n");
        else if (upper === "DATA") {
          inData = true;
          socket.write("354 End data with <CR><LF>.<CR><LF>\r\n");
        } else if (upper === "QUIT") {
          socket.write("221 2.0.0 Bye\r\n");
          socket.end();
        } else {
          socket.write("250 Ok\r\n");
        }
      }
    });
  });
  return new Promise((resolve) => server.listen(smtpPort, "0.0.0.0", () => resolve(server)));
}

function run(program, args, quiet = false) {
  try {
    return execFileSync(program, args, {
      encoding: "utf8",
      stdio: quiet ? ["ignore", "pipe", "pipe"] : "inherit",
    });
  } catch (error) {
    // CLI status output and app environment may contain credentials.
    throw new Error(`${program} ${args[0]} failed (exit ${error.status ?? "unknown"})`);
  }
}

function cli(...args) {
  return run("supabase", ["--workdir", dir, ...args], true);
}

async function ready(url, headers) {
  for (let attempt = 0; attempt < 30; attempt++) {
    try {
      const response = await fetch(url, { headers, signal: AbortSignal.timeout(1000) });
      if (response.ok) return;
    } catch {
      // The process can be listening before Auth is ready.
    }
    await delay(400);
  }
  throw new Error("Local test service did not become ready");
}

function cookieHeader(jar) {
  return [...jar].map(([name, value]) => `${name}=${value}`).join("; ");
}

function applyCookies(response, jar) {
  for (const cookie of response.headers.getSetCookie()) {
    const pair = cookie.split(";", 1)[0];
    const separator = pair.indexOf("=");
    const name = pair.slice(0, separator);
    const value = pair.slice(separator + 1);
    if (!value || /;\s*Max-Age=0(?:;|$)/i.test(cookie)) jar.delete(name);
    else jar.set(name, value);
  }
}

async function request(path, jar = new Map(), init = {}) {
  const response = await fetch(new URL(path, origin), {
    ...init,
    headers: { origin, cookie: cookieHeader(jar), ...init.headers },
    redirect: "manual",
    signal: AbortSignal.timeout(45000),
  });
  applyCookies(response, jar);
  return response;
}

function redirectTarget(response) {
  return new URL(response.headers.get("location") ?? "/", origin);
}

function getAction(html) {
  const action = html.match(/name="(\$ACTION_ID_[^"]+)"/)?.[1];
  assert.ok(action, "The form includes a server action");
  return action;
}

async function submit(path, action, jar, values = {}) {
  const form = new FormData();
  form.set(action, "");
  for (const [key, value] of Object.entries(values)) form.set(key, value);
  return request(path, jar, { method: "POST", body: form });
}

async function followMagicLink(email, jar) {
  const raw = capturedEmails.findLast((msg) => msg.toLowerCase().includes(email.toLowerCase()));
  assert.ok(raw, "Test SMTP listener received the test message");
  const decoded = raw.replace(/=\r?\n/g, "").replace(/=([0-9A-Fa-f]{2})/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
  const href = decoded.match(/href="([^"]+\/auth\/v1\/verify[^"]+)"/)?.[1]?.replaceAll("&amp;", "&");
  assert.ok(href, "Email contains a magic link");
  const link = new URL(href);
  assert.equal(link.origin, authUrl);
  const confirm = await fetch(link, { redirect: "manual" });
  const callback = redirectTarget(confirm);
  assert.equal(callback.origin, origin);
  assert.equal(callback.pathname, "/auth/callback");
  return request(callback, jar);
}

function startApp() {
  run("docker", ["run", "-d", "--name", app, "--network", "host", "--env-file", join(dir, "app.env"), image], true);
}

async function assertMember(jar, expectedId) {
  const response = await request("/api/v1/me", jar);
  assert.equal(response.status, 200, "The session authorizes the account endpoint");
  assert.match(response.headers.get("cache-control") ?? "", /no-store/);
  const member = await response.json();
  assert.ok(member.id);
  if (expectedId) assert.equal(member.id, expectedId);
  return member.id;
}

let smtpServer;
try {
  smtpServer = await startSmtpCapture();
  run("docker", ["build", "-t", image, "."]);
  cpSync("supabase", join(dir, "supabase"), {
    recursive: true,
    filter: (path) => !/\/(\.temp|\.branches)$/.test(path),
  });
  const configFile = join(dir, "supabase", "config.toml");
  const localConfig = readFileSync(configFile, "utf8")
    .replace(/project_id = ".*"/, `project_id = "${project}"`)
    .replaceAll("54320", "55420").replaceAll("54321", "55421")
    .replaceAll("54322", "55422")
    .replaceAll("localhost:3000", "localhost:55400")
    // A test-only short lifetime enters the SDK refresh window in ~30 seconds.
    .replace("[auth]\n", "[auth]\njwt_expiry = 120\n")
    .replace(
      "[auth.email]\n",
      `[auth.email.smtp]\nenabled = true\nhost = "host.docker.internal"\nport = ${smtpPort}\nuser = "test"\npass = "test"\nadmin_email = "auth@example.test"\nsender_name = "Like It Out"\n\n[auth.email]\nmax_frequency = "10s"\n`,
    );
  writeFileSync(configFile, localConfig);
  localStackStarted = true;
  cli("start", "--exclude", "realtime,storage-api,imgproxy,postgres-meta,studio,edge-runtime,logflare,vector,supavisor,mailpit");
  const status = JSON.parse(cli("status", "-o", "json"));
  const key = status.PUBLISHABLE_KEY;
  assert.ok(key, "The disposable stack supplied a publishable key");
  writeFileSync(join(dir, "app.env"), `SUPABASE_URL=${authUrl}\nSUPABASE_PUBLISHABLE_KEY=${key}\nAPP_ORIGIN=${origin}\nAPP_INVITE_ONLY=false\nHOSTNAME=127.0.0.1\nPORT=55400\n`, {mode:0o600});

  startApp();
  await ready(origin + "/sign-in");

  const aliasUrl = "http://127.0.0.1:55400/sign-in";
  const alias = await request(aliasUrl, new Map(), { headers: { accept: "text/html" } });
  assert.equal(alias.status, 307);
  const aliasLocation = alias.headers.get("location");
  assert.ok(aliasLocation);
  assert.equal(new URL(aliasLocation, aliasUrl).href, `${origin}/sign-in`, "Loopback aliases use the same cookie host");
  assert.equal((await request("/api/v1/me")).status, 401);
  const internalUrl = "http://127.0.0.1:55400/api/v1/me";
  const internalHeaders = { accept: "text/x-component", rsc: "1" };
  let internalRequest = await request(internalUrl, new Map(), { headers: internalHeaders });
  if (internalRequest.status === 307) {
    // Next may redirect once to attach its RSC cache-busting query parameter.
    const target = new URL(internalRequest.headers.get("location"), internalUrl);
    assert.equal(target.origin, new URL(internalUrl).origin, "Flight redirects stay on the internal origin");
    internalRequest = await request(target, new Map(), { headers: internalHeaders });
  }
  assert.equal(internalRequest.status, 401, "Internal Flight requests skip the loopback browser redirect");

  const jar = new Map();
  const signin = getAction(await request("/sign-in").then(r => r.text()));
  const email = "session-regression@example.test";
  const first = await submit("/sign-in", signin, jar, { email });
  assert.equal(redirectTarget(first).searchParams.get("status"), "sent");
  const duplicate = await submit("/sign-in", signin, jar, { email });
  assert.equal(redirectTarget(duplicate).searchParams.get("status"), "throttled");

  const callback = await followMagicLink(email, jar);
  assert.equal(redirectTarget(callback).pathname, "/dashboard", "The original link works after a rejected resend");
  const sessionCookies = callback.headers.getSetCookie().filter(c => /^like-it-out-auth-55421(?:[.=])/.test(c));
  assert.ok(sessionCookies.length);
  assert.ok(sessionCookies.every(c => /;\s*HttpOnly/i.test(c) && /;\s*SameSite=Lax/i.test(c)));
  const id = await assertMember(jar);
  assert.equal(redirectTarget(await request("/sign-in", jar)).pathname, "/dashboard");

  assert.equal((await request("/api/v1/posts")).status, 401);
  const posts = await request("/api/v1/posts?platform=youtube&language=en", jar);
  assert.equal(posts.status, 200);
  assert.deepEqual(await posts.json(), { posts: [], next_cursor: null });
  assert.equal((await request("/api/v1/posts?cursor=invalid", jar)).status, 422);
  const profile = { display_name: "Local QA Creator", niche: "education", language: "en", is_public: false };
  const profileRequest = {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(profile),
  };
  assert.equal((await request("/api/v1/me/profile", jar, {
    ...profileRequest, headers: { ...profileRequest.headers, origin: "https://elsewhere.example" },
  })).status, 403);
  const profileSave = await request("/api/v1/me/profile", jar, profileRequest);
  assert.equal(profileSave.status, 200);
  assert.deepEqual(await profileSave.json(), profile);
  const profileEdit = { ...profile, display_name: "Updated QA Creator" };
  const updated = await request("/api/v1/me/profile", jar, { ...profileRequest, body: JSON.stringify(profileEdit) });
  assert.equal(updated.status, 200);
  assert.deepEqual(await updated.json(), profileEdit);

  console.log("Magic link, resend handling, cookie flags, canonical host and pilot APIs passed.");
  await delay(32000);
  const firstTab = new Map(jar);
  const secondTab = new Map(jar);
  const [a, b] = await Promise.all([request("/api/v1/me", firstTab), request("/api/v1/wallet", secondTab)]);
  assert.equal(a.status, 200);
  assert.equal(b.status, 200);
  assert.ok(a.headers.getSetCookie().length || b.headers.getSetCookie().length, "The refreshed session was written back to the client");
  const activeJar = a.headers.getSetCookie().length ? firstTab : secondTab;
  await assertMember(activeJar, id);
  console.log("Parallel session refresh passed.");

  run("docker", ["restart", "-t", "2", app], true);
  await ready(origin + "/");
  await assertMember(activeJar, id);
  console.log("Application container restart preserved the session.");
  run("docker", ["stop", "-t", "2", authContainer], true);
  const unavailable = await request("/api/v1/me", activeJar);
  assert.equal(unavailable.status, 503, "An Auth outage is a retryable failure");
  assert.equal(unavailable.headers.getSetCookie().length, 0, "The outage did not clear the session");
  const errorPage = await request("/dashboard", activeJar);
  assert.equal(errorPage.status, 200, "Auth outage does not redirect to sign-in");
  assert.match(await errorPage.text(), /temporarily unavailable/);

  console.log("Auth outage kept the session cookie and rendered a retry state.");
  run("docker", ["start", authContainer], true);
  await ready(authUrl + "/auth/v1/settings", { apikey: key });
  await assertMember(activeJar, id);

  const independent = new Map();
  const requested = await submit("/sign-in", signin, independent, { email });
  assert.equal(redirectTarget(requested).searchParams.get("status"), "sent");
  assert.equal(redirectTarget(await followMagicLink(email, independent)).pathname, "/dashboard");
  await assertMember(independent, id);

  const dashboard = await request("/dashboard", activeJar);
  const logout = await submit("/dashboard", getAction(await dashboard.text()), activeJar);
  assert.equal(redirectTarget(logout).searchParams.get("status"), "signed-out");
  assert.equal((await request("/api/v1/me", activeJar)).status, 401);
  assert.equal(redirectTarget(await request("/wallet", activeJar)).pathname, "/sign-in");
  await assertMember(independent, id);
  console.log("Parallel refresh, app restart, Auth outage/restart, and browser-local sign-out passed.");

  const listingForm = getAction(await request("/listings", independent).then(r => r.text()));
  async function publish(number, jar, publish = "active") {
    const response = await submit("/listings", listingForm, jar, {
      title: `Publish fee test ${number}`,
      url: `https://youtu.be/publishFee${number}`,
      niche: "education",
      language: "en",
      publish,
    });
    return redirectTarget(response).searchParams.get("status");
  }

  assert.equal(await publish(0, independent, "draft"), "draft");
  assert.equal((await request("/api/v1/wallet", independent).then(r => r.json())).available, 100);
  for (const number of [1, 2, 3]) assert.equal(await publish(number, independent), "published");
  assert.equal((await request("/api/v1/wallet", independent).then(r => r.json())).available, 25);
  const outcomes = await Promise.all([publish(4, new Map(independent)), publish(5, new Map(independent))]);
  assert.deepEqual(outcomes.sort(), ["insufficient", "published"], "Parallel publishes cannot both spend the same 25 coins");
  assert.equal((await request("/api/v1/wallet", independent).then(r => r.json())).available, 0);
  const { transactions } = await request("/api/v1/wallet/transactions", independent).then(r => r.json());
  const fees = transactions.filter(t => t.kind === "campaign_publish_fee");
  assert.equal(fees.length, 4);
  assert.ok(fees.every(t => t.amount === -25));
  console.log("Publication fee, free drafts, wallet history and concurrent spend protection passed.");
} finally {
  smtpServer?.close();
  try { run("docker", ["rm", "-f", app], true); } catch { /* Test app may not have started. */ }
  if (localStackStarted) {
    cli("stop", "--project-id", project, "--no-backup");
  }
  rmSync(dir, { recursive: true, force: true });
}
