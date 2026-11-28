import test, { type TestContext } from "node:test";
import assert from "node:assert/strict";
import { requestContentCheckout } from "./content-checkout-client";
import { CONTENT_RECEIVE_PATH, readSavedOrder, saveOrder } from "./content-order";

const paymentUrl = "https://pay.lava.top/invoice/test-invoice?language=ru";

function mockStorage(t: TestContext) {
  const previous = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  const entries = new Map<string, string>();
  const storage = {
    getItem: (key: string) => entries.get(key) ?? null,
    setItem: (key: string, value: string) => { entries.set(key, value); },
  };
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: storage });
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, "localStorage", previous);
    else Reflect.deleteProperty(globalThis, "localStorage");
  });
  return storage;
}

test("a prepared invoice exposes the exact payment URL after persisting recovery credentials", async (t) => {
  mockStorage(t);
  const requests: unknown[] = [];
  t.mock.method(globalThis, "fetch", async (input: string, init: RequestInit) => {
    assert.equal(input, "/api/content-checkout/create");
    assert.equal(init.method, "POST");
    const body = JSON.parse(String(init.body));
    const saved = readSavedOrder();
    assert.ok(saved);
    assert.deepEqual(body, { ...saved, email: "buyer@example.com" });
    assert.equal(init.signal?.aborted, false);
    requests.push(body);
    return Response.json({ state: "pending", paymentUrl });
  });

  const ready = await requestContentCheckout(" Buyer@Example.com ");
  assert.deepEqual(ready, { kind: "payment", href: paymentUrl });
  assert.equal(requests.length, 1);
});

test("a lost response and retry reuse the same order and do not blame browser storage", async (t) => {
  mockStorage(t);
  const requests: unknown[] = [];
  t.mock.method(globalThis, "fetch", async (_input: string, init: RequestInit) => {
    requests.push(JSON.parse(String(init.body)));
    if (requests.length === 1) throw new TypeError("Failed to fetch");
    return Response.json({ state: "pending", paymentUrl });
  });

  await assert.rejects(requestContentCheckout("buyer@example.com"), (error: Error) => {
    assert.match(error.message, /соединение/);
    assert.doesNotMatch(error.message, /Разреши сохранение/);
    return true;
  });
  assert.deepEqual(await requestContentCheckout("buyer@example.com"), { kind: "payment", href: paymentUrl });
  assert.equal(requests.length, 2);
  assert.deepEqual(requests[1], requests[0]);
});

test("a network timeout offers a retry without a storage warning or fresh credentials", async (t) => {
  mockStorage(t);
  t.mock.method(globalThis, "fetch", async () => { throw new DOMException("Timed out", "TimeoutError"); });
  await assert.rejects(requestContentCheckout("buyer@example.com"), (error: Error) => {
    assert.match(error.message, /соединение/);
    assert.doesNotMatch(error.message, /Разреши сохранение/);
    return true;
  });
  assert.ok(readSavedOrder());
});

test("denied storage stops the request before invoice creation and explains the storage failure", async (t) => {
  const storage = mockStorage(t);
  storage.setItem = () => { throw new DOMException("Denied", "SecurityError"); };
  const fetchMock = t.mock.method(globalThis, "fetch", async () => Response.json({ state: "pending", paymentUrl }));
  await assert.rejects(requestContentCheckout("buyer@example.com"), /Разреши сохранение данных сайта/);
  assert.equal(fetchMock.mock.callCount(), 0);
});

test("rate limits and server errors keep their retry advice instead of a storage warning", async (t) => {
  mockStorage(t);
  let status = 429;
  t.mock.method(globalThis, "fetch", async () => new Response(null, { status }));
  await assert.rejects(requestContentCheckout("buyer@example.com"), /Слишком много попыток/);
  status = 503;
  await assert.rejects(requestContentCheckout("buyer@example.com"), /сохранённый заказ останется тем же/);
});

test("receipt navigation uses the saved order without rendering its secret or the bot claim", async (t) => {
  mockStorage(t);
  let state = "paid";
  t.mock.method(globalThis, "fetch", async () => Response.json({ state, claimUrl: "https://t.me/lyaminvaibot?start=private-claim" }));
  for (state of ["paid", "creating", "uncertain", "failed", "expired"]) {
    const ready = await requestContentCheckout("buyer@example.com");
    const saved = readSavedOrder();
    assert.ok(saved);
    assert.deepEqual(ready, { kind: "receipt", href: `${CONTENT_RECEIVE_PATH}?order=${saved.orderId}` });
    assert.ok(!ready.href.includes(saved.accessToken));
    assert.doesNotMatch(ready.href, /private-claim|#/);
  }
});

test("receipt stays bound to the submitted order when another tab changes the active order", async (t) => {
  mockStorage(t);
  let submittedId = "";
  const other = { orderId: "f0c710d4-dd44-4dc6-b5da-73022068625a", accessToken: "b".repeat(43) };
  t.mock.method(globalThis, "fetch", async (_input: string, init: RequestInit) => {
    submittedId = JSON.parse(String(init.body)).orderId;
    saveOrder(other);
    return Response.json({ state: "paid", claimUrl: "https://t.me/lyaminvaibot?start=private-claim" });
  });
  const ready = await requestContentCheckout("buyer@example.com");
  assert.equal(ready.href, `${CONTENT_RECEIVE_PATH}?order=${submittedId}`);
  assert.deepEqual(readSavedOrder(), other);
  assert.equal(readSavedOrder(submittedId)?.orderId, submittedId);
});
