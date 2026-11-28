import test, { type TestContext } from "node:test";
import assert from "node:assert/strict";
import { ContentCheckoutConflict, requestContentCheckout, requestReplacementContentCheckout } from "./content-checkout-client";
import { CONTENT_RECEIVE_PATH, readSavedOrder, saveOrder } from "./content-order";

const paymentUrl = "https://pay.lava.top/invoice/test-invoice?language=ru";

function mockStorage(t: TestContext) {
  const previous = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  const previousNavigator = Object.getOwnPropertyDescriptor(globalThis, "navigator");
  const entries = new Map<string, string>();
  const storage = {
    getItem: (key: string) => entries.get(key) ?? null,
    setItem: (key: string, value: string) => { entries.set(key, value); },
  };
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: storage });
  Object.defineProperty(globalThis, "navigator", {
    configurable: true,
    value: { locks: { request: async (_name: string, callback: () => unknown) => callback() } },
  });
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, "localStorage", previous);
    else Reflect.deleteProperty(globalThis, "localStorage");
    if (previousNavigator) Object.defineProperty(globalThis, "navigator", previousNavigator);
    else Reflect.deleteProperty(globalThis, "navigator");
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

async function getConflict(email = "new@example.com") {
  try {
    await requestContentCheckout(email);
    assert.fail("Expected a checkout conflict");
  } catch (cause) {
    assert.ok(cause instanceof ContentCheckoutConflict);
    return cause;
  }
}

test("only an authenticated order conflict offers an explicit choice and does not rotate credentials", async (t) => {
  mockStorage(t);
  t.mock.method(globalThis, "fetch", async () => Response.json({ error: "order_conflict" }, { status: 409 }));
  const conflict = await getConflict(" New@Example.com ");
  assert.deepEqual(conflict.order, readSavedOrder());
  assert.equal(conflict.email, "new@example.com");
  assert.equal(conflict.hasReplacement, false);
  assert.equal(conflict.receiptHref, `${CONTENT_RECEIVE_PATH}?order=${conflict.order.orderId}`);
  assert.ok(!conflict.receiptHref.includes(conflict.order.accessToken));
});

test("unrecognized conflicts do not expose the new-order option", async (t) => {
  mockStorage(t);
  t.mock.method(globalThis, "fetch", async () => Response.json({ error: "unknown" }, { status: 409 }));
  await assert.rejects(requestContentCheckout("buyer@example.com"), (error: Error) => {
    assert.ok(!(error instanceof ContentCheckoutConflict));
    return true;
  });
});

test("confirmed replacement checks status and retries a lost response with the same new credentials", async (t) => {
  mockStorage(t);
  let conflictPhase = true;
  const creates: Array<{ orderId: string; accessToken: string; email: string }> = [];
  let statusCalls = 0;
  t.mock.method(globalThis, "fetch", async (input: string, init: RequestInit) => {
    const body = JSON.parse(String(init.body));
    if (conflictPhase) return Response.json({ error: "order_conflict" }, { status: 409 });
    if (input.endsWith("/status")) {
      statusCalls++;
      assert.deepEqual(body, conflict.order);
      return Response.json({ state: "pending", paymentUrl });
    }
    creates.push(body);
    if (creates.length === 1) throw new TypeError("response lost");
    return Response.json({ state: "pending", paymentUrl });
  });
  const conflict = await getConflict();
  conflictPhase = false;
  await assert.rejects(requestReplacementContentCheckout(conflict), /соединение/);
  assert.equal(conflict.hasReplacement, true);
  assert.deepEqual(readSavedOrder(conflict.order.orderId), conflict.order);
  assert.deepEqual(await requestReplacementContentCheckout(conflict), { kind: "payment", href: paymentUrl });
  assert.equal(statusCalls, 1);
  assert.equal(creates.length, 2);
  assert.deepEqual(creates[1], creates[0]);
  assert.notEqual(creates[0].orderId, conflict.order.orderId);
  assert.equal(creates[0].email, "new@example.com");
});

test("a double confirmation shares one status check and one invoice request", async (t) => {
  mockStorage(t);
  let conflictPhase = true;
  let statusCalls = 0;
  let creates = 0;
  t.mock.method(globalThis, "fetch", async (input: string) => {
    if (conflictPhase) return Response.json({ error: "order_conflict" }, { status: 409 });
    if (input.endsWith("/status")) {
      statusCalls++;
      return Response.json({ state: "pending", paymentUrl });
    }
    creates++;
    return Response.json({ state: "pending", paymentUrl });
  });
  const conflict = await getConflict();
  conflictPhase = false;
  const results = await Promise.all([requestReplacementContentCheckout(conflict), requestReplacementContentCheckout(conflict)]);
  assert.deepEqual(results[0], results[1]);
  assert.equal(statusCalls, 1);
  assert.equal(creates, 1);
});

test("a browser without Web Locks opens the original receipt without rotating or creating an invoice", async (t) => {
  mockStorage(t);
  Object.defineProperty(navigator, "locks", { configurable: true, value: undefined });
  let conflictPhase = true;
  let statusCalls = 0;
  t.mock.method(globalThis, "fetch", async (input: string) => {
    if (conflictPhase) return Response.json({ error: "order_conflict" }, { status: 409 });
    assert.ok(input.endsWith("/status"), "must not create a replacement invoice without a cross-tab lock");
    statusCalls++;
    return Response.json({ state: "pending", paymentUrl });
  });
  const conflict = await getConflict();
  conflictPhase = false;
  assert.deepEqual(await requestReplacementContentCheckout(conflict), { kind: "receipt", href: conflict.receiptHref });
  assert.equal(statusCalls, 1);
  assert.equal(conflict.hasReplacement, false);
  assert.deepEqual(readSavedOrder(), conflict.order);
  assert.deepEqual(readSavedOrder(conflict.order.orderId), conflict.order);
});

test("paid or unresolved saved orders open their receipt instead of a new invoice", async (t) => {
  mockStorage(t);
  let conflictPhase = true;
  let state = "paid";
  t.mock.method(globalThis, "fetch", async (input: string) => {
    if (conflictPhase) return Response.json({ error: "order_conflict" }, { status: 409 });
    assert.ok(input.endsWith("/status"), "must not create another invoice");
    return Response.json({ state });
  });
  const conflict = await getConflict();
  conflictPhase = false;
  for (state of ["paid", "creating", "uncertain"]) {
    const ready = await requestReplacementContentCheckout(conflict);
    assert.deepEqual(ready, { kind: "receipt", href: conflict.receiptHref });
    assert.deepEqual(readSavedOrder(), conflict.order);
    assert.equal(conflict.hasReplacement, false);
  }
});

test("failed status verification retains both the conflict and the original order for retry", async (t) => {
  mockStorage(t);
  let conflictPhase = true;
  let status = 503;
  let malformed = false;
  t.mock.method(globalThis, "fetch", async (input: string) => {
    if (conflictPhase) return Response.json({ error: "order_conflict" }, { status: 409 });
    assert.ok(input.endsWith("/status"));
    return Response.json(malformed ? { state: "unknown" } : { error: "unavailable" }, { status });
  });
  const conflict = await getConflict();
  conflictPhase = false;
  await assert.rejects(requestReplacementContentCheckout(conflict), /проверить сохранённый заказ/);
  status = 200;
  malformed = true;
  await assert.rejects(requestReplacementContentCheckout(conflict), /проверить сохранённый заказ/);
  assert.deepEqual(readSavedOrder(), conflict.order);
  assert.equal(conflict.hasReplacement, false);
});

test("a tab switch during status verification cannot replace the other tab's active order", async (t) => {
  mockStorage(t);
  let conflictPhase = true;
  const other = { orderId: "f0c710d4-dd44-4dc6-b5da-73022068625a", accessToken: "b".repeat(43) };
  t.mock.method(globalThis, "fetch", async (input: string) => {
    if (conflictPhase) return Response.json({ error: "order_conflict" }, { status: 409 });
    assert.ok(input.endsWith("/status"));
    saveOrder(other);
    return Response.json({ state: "pending", paymentUrl });
  });
  const conflict = await getConflict();
  conflictPhase = false;
  await assert.rejects(requestReplacementContentCheckout(conflict), /другой вкладке/);
  assert.deepEqual(readSavedOrder(), other);
  assert.deepEqual(readSavedOrder(conflict.order.orderId), conflict.order);
});

test("retry remains bound to its replacement when another tab selects a different order", async (t) => {
  mockStorage(t);
  let conflictPhase = true;
  const requests: unknown[] = [];
  const other = { orderId: "f0c710d4-dd44-4dc6-b5da-73022068625a", accessToken: "b".repeat(43) };
  t.mock.method(globalThis, "fetch", async (input: string, init: RequestInit) => {
    if (conflictPhase) return Response.json({ error: "order_conflict" }, { status: 409 });
    if (input.endsWith("/status")) return Response.json({ state: "pending", paymentUrl });
    requests.push(JSON.parse(String(init.body)));
    if (requests.length === 1) {
      saveOrder(other);
      throw new TypeError("response lost");
    }
    return Response.json({ state: "pending", paymentUrl });
  });
  const conflict = await getConflict();
  conflictPhase = false;
  await assert.rejects(requestReplacementContentCheckout(conflict), /соединение/);
  await requestReplacementContentCheckout(conflict);
  assert.equal(requests.length, 2);
  assert.deepEqual(requests[0], requests[1]);
  assert.deepEqual(readSavedOrder(), other);
  assert.deepEqual(readSavedOrder(conflict.order.orderId), conflict.order);
});

test("failed and expired original orders allow an explicit replacement after verification", async (t) => {
  mockStorage(t);
  let conflictPhase = true;
  let state = "failed";
  let creates = 0;
  t.mock.method(globalThis, "fetch", async (input: string) => {
    if (conflictPhase) return Response.json({ error: "order_conflict" }, { status: 409 });
    if (input.endsWith("/status")) return Response.json({ state });
    creates++;
    return Response.json({ state: "pending", paymentUrl });
  });
  for (state of ["failed", "expired"]) {
    conflictPhase = true;
    const conflict = await getConflict();
    conflictPhase = false;
    assert.deepEqual(await requestReplacementContentCheckout(conflict), { kind: "payment", href: paymentUrl });
    assert.notEqual(readSavedOrder()?.orderId, conflict.order.orderId);
    assert.deepEqual(readSavedOrder(conflict.order.orderId), conflict.order);
  }
  assert.equal(creates, 2);
});
