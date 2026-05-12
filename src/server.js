import http from "node:http";
import { rewriteModelName } from "./model-map.js";

const PORT = Number.parseInt(process.env.PORT ?? "8787", 10);
const DEEPSEEK_ANTHROPIC_BASE_URL =
  process.env.DEEPSEEK_ANTHROPIC_BASE_URL ?? "https://api.deepseek.com/anthropic";

const HOP_BY_HOP_HEADERS = new Set([
  "connection",
  "content-encoding",
  "content-length",
  "host",
  "keep-alive",
  "proxy-authenticate",
  "proxy-authorization",
  "te",
  "trailer",
  "transfer-encoding",
  "upgrade"
]);

function collectRequestBody(request) {
  return new Promise((resolve, reject) => {
    const chunks = [];

    request.on("data", (chunk) => chunks.push(chunk));
    request.on("end", () => resolve(Buffer.concat(chunks)));
    request.on("error", reject);
  });
}

function buildTargetUrl(requestUrl) {
  const localUrl = new URL(requestUrl, "http://127.0.0.1");
  const targetBaseUrl = new URL(DEEPSEEK_ANTHROPIC_BASE_URL);
  const localPath = localUrl.pathname.replace(/^\/anthropic(?=\/|$)/, "");
  const targetPath = `${targetBaseUrl.pathname.replace(/\/$/, "")}${localPath || ""}`;

  return new URL(`${targetPath}${localUrl.search}`, targetBaseUrl);
}

function buildForwardHeaders(headers) {
  const forwardHeaders = new Headers();

  for (const [name, value] of Object.entries(headers)) {
    if (!value || HOP_BY_HOP_HEADERS.has(name.toLowerCase())) {
      continue;
    }

    forwardHeaders.set(name, Array.isArray(value) ? value.join(", ") : value);
  }

  return forwardHeaders;
}

async function proxyRequest(request, response) {
  const rawBody = await collectRequestBody(request);
  const headers = buildForwardHeaders(request.headers);
  let outgoingBody = rawBody;

  if ((headers.get("content-type") ?? "").includes("application/json") && rawBody.length > 0) {
    const rewrittenBody = rewriteModelName(JSON.parse(rawBody.toString("utf8")));
    outgoingBody = Buffer.from(JSON.stringify(rewrittenBody));
    headers.set("content-length", String(outgoingBody.length));
  }

  const upstreamResponse = await fetch(buildTargetUrl(request.url), {
    method: request.method,
    headers,
    body: request.method === "GET" || request.method === "HEAD" ? undefined : outgoingBody
  });

  response.statusCode = upstreamResponse.status;
  response.statusMessage = upstreamResponse.statusText;

  upstreamResponse.headers.forEach((value, name) => {
    if (!HOP_BY_HOP_HEADERS.has(name.toLowerCase())) {
      response.setHeader(name, value);
    }
  });

  if (!upstreamResponse.body) {
    response.end();
    return;
  }

  for await (const chunk of upstreamResponse.body) {
    response.write(chunk);
  }

  response.end();
}

const server = http.createServer((request, response) => {
  proxyRequest(request, response).catch((error) => {
    response.statusCode = 502;
    response.setHeader("content-type", "application/json; charset=utf-8");
    response.end(JSON.stringify({ error: error.message }));
  });
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`Claude DeepSeek proxy listening on http://127.0.0.1:${PORT}/anthropic`);
});
