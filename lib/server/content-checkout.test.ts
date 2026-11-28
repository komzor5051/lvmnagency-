import test from "node:test";
import assert from "node:assert/strict";
import { createContentCheckoutProxy } from "./content-checkout";

const ORDER = "c0f710d4-dd44-4dc6-b5da-73022068625a";
const TOKEN = "a".repeat(43);
const SECRET = "server-checkout-secret";
const BASE = "https://lvmn-leadbot-production-705f.up.railway.app";
const SITE = "https://vladlyamin.ru";
const PAYMENT = "https://pay.lava.top/invoice/example";
const CLAIM = `https://t.me/lyaminvaibot?start=claim_${"b".repeat(43)}`;
const input = { orderId: ORDER, accessToken: TOKEN, email: " Buyer@Example.com " };
function request(body: unknown = input, headers: Record<string, string> = {}) {
  return new Request(`${SITE}/api/content-checkout/create`, {
    method: "POST", headers: { origin: SITE, "content-type": "application/json", "x-real-ip": "192.0.2.1", ...headers },
    body: JSON.stringify(body),
  });
}
function setup(extra: Partial<Parameters<typeof createContentCheckoutProxy>[0]> = {}) {
  const calls: Array<{ url: string; init: RequestInit }> = [];
  let response: unknown = { state: "pending", paymentUrl: PAYMENT };
  let upstreamStatus = 200;
  const proxy = createContentCheckoutProxy({ baseUrl: BASE, secret: SECRET,
    fetcher: async (url, init) => { calls.push({ url: String(url), init: init! }); return Response.json(response, { status: upstreamStatus }); },
    ...extra,
  });
  return { proxy, calls, upstream(body: unknown, status = 200) { response = body; upstreamStatus = status; } };
}

test("create sends only validated credentials and email to the authenticated backend", async () => {
  const { proxy, calls } = setup();
  const result = await proxy.create(request());
  assert.equal(result.status, 200);
  assert.deepEqual(await result.json(), { state: "pending", paymentUrl: PAYMENT });
  assert.match(result.headers.get("cache-control")!, /no-store/);
  assert.equal(calls[0].url, `${BASE}/internal/content-checkout`);
  assert.equal(calls[0].init.method, "POST");
  assert.deepEqual(JSON.parse(calls[0].init.body as string), { ...input, email: "buyer@example.com" });
  assert.equal(new Headers(calls[0].init.headers).get("x-api-key"), SECRET);
  assert.equal(calls[0].init.redirect, "error");
  assert.equal(calls[0].init.cache, "no-store");
  assert.ok(calls[0].init.signal instanceof AbortSignal);
});

test("status keeps access token in the upstream header and never in its URL", async () => {
  const { proxy, calls, upstream } = setup();
  upstream({ state: "paid", claimUrl: CLAIM, private: "not forwarded" });
  const result = await proxy.status(request({ orderId: ORDER, accessToken: TOKEN }));
  assert.equal(result.status, 200);
  assert.deepEqual(await result.json(), { state: "paid", claimUrl: CLAIM });
  assert.equal(calls[0].url, `${BASE}/internal/content-checkout/${ORDER}`);
  assert.equal(calls[0].init.method, "GET");
  assert.equal(new Headers(calls[0].init.headers).get("x-order-token"), TOKEN);
  assert.equal(calls[0].init.body, undefined);
  assert.ok(!calls[0].url.includes(TOKEN));
});

test("invalid UUID, token and email are rejected before any backend request", async () => {
  for (const body of [null, [], {}, { ...input, orderId: "not-a-uuid" },
    { ...input, orderId: ORDER.replace("4dc6", "1dc6") }, { ...input, accessToken: "a".repeat(42) },
    { ...input, accessToken: "+".repeat(43) }, { ...input, email: "bad" },
    { ...input, email: `${"x".repeat(250)}@example.com` }]) {
    const { proxy, calls } = setup();
    assert.equal((await proxy.create(request(body))).status, 400);
    assert.equal(calls.length, 0);
  }
});

test("cross-origin, non-JSON and untrusted IP requests cannot create invoices", async () => {
  for (const [headers, expected] of [
    [{ origin: "https://attacker.test" }, 403], [{ origin: "null" }, 403],
    [{ "content-type": "text/plain" }, 415], [{ "x-real-ip": "" }, 503],
    [{ "x-real-ip": "192.0.2.1, 198.51.100.2" }, 503],
  ] as Array<[Record<string, string>, number]>) {
    const { proxy, calls } = setup();
    assert.equal((await proxy.create(request(input, headers))).status, expected);
    assert.equal(calls.length, 0);
  }
});

test("both declared and streamed oversized JSON bodies are rejected", async () => {
  const { proxy, calls } = setup();
  assert.equal((await proxy.create(request(input, { "content-length": "99999" }))).status, 413);
  assert.equal((await proxy.create(request({ ...input, padding: "x".repeat(3000) }))).status, 413);
  assert.equal(calls.length, 0);
});

test("absent or invalid backend configuration returns 503 without a fallback", async () => {
  for (const extra of [{ secret: "" }, { baseUrl: "" }, { baseUrl: "http://leadbot.up.railway.app" },
    { baseUrl: `${BASE}/health` }, { baseUrl: "https://attacker.test" }, { baseUrl: `${BASE}?x=1` }]) {
    const { proxy, calls } = setup(extra);
    const response = await proxy.create(request());
    assert.equal(response.status, 503);
    assert.deepEqual(await response.json(), { error: "checkout_unavailable" });
    assert.equal(calls.length, 0);
  }
});

test("payment links are limited to exact provider HTTPS hosts", async () => {
  for (const paymentUrl of ["https://lava.top.attacker.test/pay", "https://evil.lava.top/pay",
    "http://pay.lava.top/invoice", "https://user:pass@pay.lava.top/invoice", "javascript:alert(1)"]) {
    const { proxy, upstream } = setup(); upstream({ state: "pending", paymentUrl });
    assert.equal((await proxy.create(request())).status, 503);
  }
  const { proxy, upstream } = setup(); upstream({ state: "pending", paymentUrl: "https://app.lava.top/pay" });
  assert.equal((await proxy.create(request())).status, 200);
});

test("paid state requires an exact bot claim and cannot also expose a payment link", async () => {
  for (const body of [{ state: "paid" }, { state: "paid", claimUrl: CLAIM, paymentUrl: PAYMENT },
    { state: "pending", claimUrl: CLAIM }, { state: "creating", paymentUrl: PAYMENT },
    { state: "paid", claimUrl: CLAIM.replace("lyaminvaibot", "Systemaiclubbot") },
    { state: "paid", claimUrl: `${CLAIM}&email=private@example.com` },
    { state: "paid", claimUrl: CLAIM.replace("claim_", "b_") },
    { state: "paid", claimUrl: "https://t.me.evil.test/lyaminvaibot?start=claim_bad" },
    { state: "unexpected" }]) {
    const { proxy, upstream } = setup(); upstream(body);
    assert.equal((await proxy.status(request({ orderId: ORDER, accessToken: TOKEN }))).status, 503);
  }
});

test("non-paid states never manufacture claims", async () => {
  for (const state of ["pending", "creating", "uncertain", "failed", "expired"]) {
    const { proxy, upstream } = setup(); upstream({ state });
    const response = await proxy.status(request({ orderId: ORDER, accessToken: TOKEN }));
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { state });
  }
});

test("backend errors are sanitized and never fall back to direct Lava checkout", async () => {
  for (const [status, expected] of [[400, 400], [404, 404], [409, 409], [410, 410], [500, 503], [503, 503]]) {
    const { proxy, upstream, calls } = setup(); upstream({ error: `${SECRET} private@example.com` }, status);
    const response = await proxy.create(request());
    assert.equal(response.status, expected);
    const body = JSON.stringify(await response.json());
    assert.ok(!body.includes(SECRET) && !body.includes("@") && !body.includes("fallback"));
    assert.equal(calls.length, 1);
  }
});

test("network and timeout failures return retryable 503 without fallback requests", async () => {
  for (const error of [new Error("private details"), new DOMException("timeout", "TimeoutError")]) {
    let calls = 0;
    const { proxy } = setup({ fetcher: async () => { calls++; throw error; } });
    const response = await proxy.create(request());
    assert.equal(response.status, 503);
    assert.deepEqual(await response.json(), { error: "checkout_unavailable" });
    assert.equal(calls, 1);
  }
});

test("creation limits use trusted IP, ignore forwarded-for rotation and expire", async () => {
  let now = 0;
  const { proxy, calls } = setup({ now: () => now });
  for (let i = 0; i < 6; i++) assert.equal((await proxy.create(request(input, { "x-forwarded-for": `198.51.100.${i}` }))).status, 200);
  assert.equal((await proxy.create(request())).status, 429);
  assert.equal(calls.length, 6);
  now += 15 * 60 * 1000;
  assert.equal((await proxy.create(request())).status, 200);
});

test("rate-limit storage remains bounded and fails closed for excess new clients", async () => {
  const { proxy, calls } = setup({ maxRateLimitEntries: 2 });
  assert.equal((await proxy.create(request(input, { "x-real-ip": "192.0.2.1" }))).status, 200);
  assert.equal((await proxy.create(request(input, { "x-real-ip": "192.0.2.2" }))).status, 200);
  assert.equal((await proxy.create(request(input, { "x-real-ip": "192.0.2.3" }))).status, 429);
  assert.equal(calls.length, 2);
});
