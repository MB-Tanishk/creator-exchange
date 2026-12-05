import assert from "node:assert/strict";
import { createServer } from "node:http";

const accepted = [];
const attempts = [];
let rejectVerificationResend = false;

createServer(async (request, response) => {
  if (request.headers["x-api-key"] !== process.env.TEST_PROVIDER_KEY) {
    response.writeHead(401).end();
    return;
  }

  if (request.method === "GET" && request.url === "/test/state") {
    response.writeHead(200, { "content-type": "application/json" });
    response.end(JSON.stringify({ accepted, attempts }));
    return;
  }
  if (request.method === "POST" && request.url?.startsWith("/test/reject-resend")) {
    rejectVerificationResend = request.url.endsWith("=true");
    response.writeHead(204).end();
    return;
  }
  if (request.method !== "POST" || request.url !== "/v1/send/transactional") {
    response.writeHead(404).end();
    return;
  }

  let body = "";
  for await (const chunk of request) body += chunk;
  const mail = JSON.parse(body);
  assert.match(mail.to, /@example\.test$/);
  attempts.push(mail);
  if (mail.to === "slow-provider@example.test") return;
  if (mail.to === "rejected-provider@example.test" ||
      (rejectVerificationResend && mail.to === "signup-regression@example.test")) {
    response.writeHead(400).end();
    return;
  }
  if (mail.to === "signup-regression@example.test" &&
      attempts.filter(attempt => attempt.to === mail.to).length === 1) {
    response.writeHead(503).end();
    return;
  }
  accepted.push(mail);
  response.writeHead(202).end();
}).listen(Number(process.env.PORT), "0.0.0.0");
