import { isIP } from "node:net";

const BACKEND_ORIGIN = "https://lvmn-leadbot-production-705f.up.railway.app";
const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const TOKEN = /^[A-Za-z0-9_-]{43}$/;
const EMAIL = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/;
const STATES = new Set(["pending", "creating", "uncertain", "paid", "failed", "expired"]);
const PAYMENT_HOSTS = new Set(["pay.lava.top", "app.lava.top"]);
const RESPONSE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
  "Pragma": "no-cache",
  "Referrer-Policy": "no-referrer",
  "X-Content-Type-Options": "nosniff",
};

interface ProxyOptions {
  baseUrl?: string;
  secret?: string;
  siteOrigin?: string;
  fetcher?: typeof fetch;
  now?: () => number;
  maxRateLimitEntries?: number;
}

class RequestError extends Error {
  constructor(readonly status: number, readonly code: string) { super(code); }
}

function reply(body: unknown, status = 200) {
  return Response.json(body, { status, headers: { ...RESPONSE_HEADERS,
    ...(status === 429 ? { "Retry-After": "60" } : {}) } });
}

// Refuse new keys at capacity instead of evicting live limits: rotating clients
// must not turn a bounded map into unlimited invoice creation.
function limiter(limit: number, windowMs: number, maxEntries: number, now: () => number) {
  const entries = new Map<string, { count: number; until: number }>();
  return (key: string) => {
    const time = now();
    for (const [ip, value] of entries) if (value.until <= time) entries.delete(ip);
    const current = entries.get(key);
    if (current) {
      if (current.count >= limit) return false;
      current.count++;
    } else {
      if (entries.size >= maxEntries) return false;
      entries.set(key, { count: 1, until: time + windowMs });
    }
    return true;
  };
}

async function limitedJson(message: Pick<Request, "headers" | "body">, maximum: number): Promise<unknown> {
  const length = message.headers.get("content-length");
  if (length && (!/^\d+$/.test(length) || Number(length) > maximum)) {
    throw new RequestError(413, "request_too_large");
  }
  if (!message.body) throw new RequestError(400, "invalid_request");
  const reader = message.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let bytes = 0;
  let text = "";
  try {
    for (;;) {
      const chunk = await reader.read();
      if (chunk.done) break;
      bytes += chunk.value.byteLength;
      if (bytes > maximum) {
        await reader.cancel();
        throw new RequestError(413, "request_too_large");
      }
      text += decoder.decode(chunk.value, { stream: true });
    }
    return JSON.parse(text + decoder.decode());
  } catch (error) {
    if (error instanceof RequestError) throw error;
    throw new RequestError(400, "invalid_request");
  } finally {
    reader.releaseLock();
  }
}

function object(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown> : null;
}

function safeUrl(value: unknown): URL | null {
  if (typeof value !== "string" || value.length > 2048) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password && !url.port && !url.hash ? url : null;
  } catch { return null; }
}

function verifiedResponse(value: unknown) {
  const body = object(value);
  if (!body || typeof body.state !== "string" || !STATES.has(body.state)) throw new Error("invalid_upstream");
  if (body.state === "paid") {
    const url = safeUrl(body.claimUrl);
    const starts = url?.searchParams.getAll("start");
    if (body.paymentUrl !== undefined || !url || url.hostname !== "t.me" || url.pathname !== "/lyaminvaibot"
      || [...url.searchParams.keys()].length !== 1 || starts?.length !== 1
      || !/^claim_[A-Za-z0-9_-]{43}$/.test(starts[0])) throw new Error("invalid_upstream");
    return { state: body.state, claimUrl: url.href };
  }
  if (body.claimUrl !== undefined) throw new Error("invalid_upstream");
  if (body.paymentUrl !== undefined) {
    const url = safeUrl(body.paymentUrl);
    if (body.state !== "pending" || !url || !PAYMENT_HOSTS.has(url.hostname)) throw new Error("invalid_upstream");
    return { state: body.state, paymentUrl: url.href };
  }
  return { state: body.state };
}

export function createContentCheckoutProxy(options: ProxyOptions = {}) {
  const fetcher = options.fetcher ?? fetch;
  const now = options.now ?? Date.now;
  const maxEntries = Math.max(1, Math.min(4096, options.maxRateLimitEntries ?? 4096));
  const allowCreate = limiter(6, 15 * 60_000, maxEntries, now);
  const allowStatus = limiter(120, 60_000, maxEntries, now);
  const siteOrigin = options.siteOrigin ?? "https://vladlyamin.ru";
  const allowedOrigins = new Set([siteOrigin, "https://vladlyamin.ru", "https://www.vladlyamin.ru"]);
  let configured = false;
  try {
    const base = new URL(options.baseUrl ?? "");
    configured = base.origin === BACKEND_ORIGIN && base.pathname === "/" && !base.search && !base.hash
      && !base.username && !base.password && !!options.secret?.trim();
  } catch { /* Missing configuration fails closed without creating an invoice. */ }

  async function handle(request: Request, mode: "create" | "status") {
    try {
      if (request.method !== "POST") throw new RequestError(405, "method_not_allowed");
      if (!allowedOrigins.has(request.headers.get("origin") ?? "")) throw new RequestError(403, "invalid_origin");
      if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
        throw new RequestError(415, "invalid_content_type");
      }
      if (!configured) throw new RequestError(503, "checkout_unavailable");
      // nginx overwrites X-Real-IP with $remote_addr. X-Forwarded-For is ignored.
      const ip = request.headers.get("x-real-ip") ?? "";
      if (!isIP(ip)) throw new RequestError(503, "checkout_unavailable");
      if (!(mode === "create" ? allowCreate : allowStatus)(ip)) throw new RequestError(429, "rate_limited");
      const body = object(await limitedJson(request, 2048));
      if (!body || typeof body.orderId !== "string" || !UUID_V4.test(body.orderId)
        || typeof body.accessToken !== "string" || !TOKEN.test(body.accessToken)) throw new RequestError(400, "invalid_request");
      const orderId = body.orderId.toLowerCase();
      const accessToken = body.accessToken;
      let email: string | undefined;
      if (mode === "create") {
        email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
        if (email.length > 254 || !EMAIL.test(email)) throw new RequestError(400, "invalid_request");
      }

      try {
        const upstream = await fetcher(`${BACKEND_ORIGIN}/internal/content-checkout${mode === "status" ? `/${orderId}` : ""}`, {
          method: mode === "create" ? "POST" : "GET",
          headers: { "X-Api-Key": options.secret!, ...(mode === "create"
            ? { "Content-Type": "application/json" }
            : { "X-Order-Token": accessToken }) },
          ...(mode === "create" ? { body: JSON.stringify({ orderId, accessToken, email }) } : {}),
          cache: "no-store", redirect: "error", signal: AbortSignal.timeout(20_000),
        });
        if (!upstream.ok) {
          await upstream.body?.cancel().catch(() => {});
          const errors: Record<number, string> = { 400: "invalid_request", 404: "order_not_found", 409: "order_conflict", 410: "order_expired", 429: "rate_limited" };
          return reply({ error: errors[upstream.status] ?? "checkout_unavailable" }, errors[upstream.status] ? upstream.status : 503);
        }
        return reply(verifiedResponse(await limitedJson(upstream, 8192)));
      } catch {
        // Tokens, buyer email and raw provider errors never enter site logs.
        return reply({ error: "checkout_unavailable" }, 503);
      }
    } catch (error) {
      return error instanceof RequestError
        ? reply({ error: error.code }, error.status)
        : reply({ error: "checkout_unavailable" }, 503);
    }
  }
  return { create: (request: Request) => handle(request, "create"), status: (request: Request) => handle(request, "status") };
}

export const contentCheckoutProxy = createContentCheckoutProxy({
  baseUrl: process.env.CONTENT_WEB_CHECKOUT_URL,
  secret: process.env.CONTENT_WEB_CHECKOUT_SECRET,
  siteOrigin: process.env.NEXT_PUBLIC_SITE_URL,
});
