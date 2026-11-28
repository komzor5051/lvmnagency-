import test, { type TestContext } from "node:test";
import assert from "node:assert/strict";
import { canReplaceOrder, CONTENT_ORDER_KEY, orderFromFragment, parseContentOrder, prepareOrder, readSavedOrder, receiveHref, replaceConflictingOrder, replaceUnpaidOrder, saveOrder } from "./content-order";

const order = { orderId: "95587534-7861-43f7-9cd3-5338642dd0e0", accessToken: "a".repeat(43) };

test("receipt access is carried in the fragment, never the HTTP query", () => {
  const url = new URL(receiveHref(order), "https://vladlyamin.ru");
  assert.equal(url.search, "");
  assert.deepEqual(orderFromFragment(url.hash), order);
  assert.equal(orderFromFragment("#status=success&invoiceId=anything"), null);
});

test("rejects malformed order credentials and does not retain extra fields", () => {
  assert.equal(parseContentOrder({ ...order, accessToken: "short" }), null);
  assert.equal(parseContentOrder({ ...order, orderId: "../../../" }), null);
  assert.equal(parseContentOrder(null), null);
  assert.deepEqual(parseContentOrder({ ...order, status: "paid" }), order);
});

test("a new purchase is offered only after definite unpaid terminal states", () => {
  for (const state of ["paid", "pending", "uncertain", "creating"] as const) assert.equal(canReplaceOrder(state), false);
  assert.equal(canReplaceOrder("failed"), true);
  assert.equal(canReplaceOrder("expired"), true);
});

function mockStorage(t: TestContext) {
  const previous = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  const entries = new Map<string, string>();
  const storage = {
    getItem: (key: string) => entries.get(key) ?? null,
    setItem: (key: string, value: string) => { entries.set(key, value); },
    removeItem: (key: string) => { entries.delete(key); },
  };
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: storage });
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, "localStorage", previous);
    else Reflect.deleteProperty(globalThis, "localStorage");
  });
  return { entries, storage };
}

test("a request retry reuses the persisted order and access token", (t) => {
  mockStorage(t);
  const first = prepareOrder();
  assert.match(first.accessToken, /^[A-Za-z0-9_-]{43}$/);
  assert.deepEqual(prepareOrder(), first);
  assert.deepEqual(readSavedOrder(), first);
  assert.deepEqual(readSavedOrder(first.orderId), first);
});

test("terminal reset preserves the old receipt while allowing a fresh order", (t) => {
  mockStorage(t);
  for (const state of ["failed", "expired"] as const) {
    const previous = prepareOrder();
    replaceUnpaidOrder(previous, state);
    assert.equal(readSavedOrder(), null);
    assert.deepEqual(readSavedOrder(previous.orderId), previous);
    const next = prepareOrder();
    assert.notEqual(next.orderId, previous.orderId);
    assert.notEqual(next.accessToken, previous.accessToken);
    assert.deepEqual(readSavedOrder(previous.orderId), previous);
    assert.deepEqual(readSavedOrder(), next);
  }
});

test("pending, creating, uncertain and paid orders cannot be reset", (t) => {
  mockStorage(t);
  const existing = prepareOrder();
  for (const state of ["pending", "creating", "uncertain", "paid"] as const) {
    assert.throws(() => replaceUnpaidOrder(existing, state), /may still be payable/);
    assert.deepEqual(readSavedOrder(), existing);
    assert.deepEqual(readSavedOrder(existing.orderId), existing);
  }
});

test("resetting an archived receipt does not discard another active order", (t) => {
  mockStorage(t);
  const archived = prepareOrder();
  replaceUnpaidOrder(archived, "expired");
  const active = prepareOrder();
  replaceUnpaidOrder(archived, "failed");
  assert.deepEqual(readSavedOrder(), active);
  assert.deepEqual(readSavedOrder(archived.orderId), archived);
});

test("storage denial fails before checkout can proceed, including a partial write", (t) => {
  const { entries, storage } = mockStorage(t);
  let requestCalls = 0;
  const startCheckout = () => {
    const credentials = prepareOrder();
    requestCalls++;
    return credentials;
  };
  storage.setItem = () => { throw new Error("storage denied"); };
  assert.throws(startCheckout, /storage denied/);
  assert.equal(requestCalls, 0);
  assert.equal(entries.size, 0);
  storage.setItem = (key, value) => {
    if (key === CONTENT_ORDER_KEY) throw new Error("storage quota");
    entries.set(key, value);
  };
  assert.throws(startCheckout, /storage quota/);
  assert.equal(requestCalls, 0);
  assert.equal(readSavedOrder(), null);
  assert.equal(entries.size, 1);
});

test("corrupt storage fails closed and a valid explicit receipt remains recoverable", (t) => {
  const { entries } = mockStorage(t);
  saveOrder(order);
  entries.set(CONTENT_ORDER_KEY, "not json");
  assert.equal(readSavedOrder(), null);
  assert.deepEqual(readSavedOrder(order.orderId), order);
  assert.equal(readSavedOrder("unknown-order"), null);
});

test("explicit conflict replacement retains the old receipt and persists a reusable new order", (t) => {
  mockStorage(t);
  const previous = prepareOrder();
  const replacement = replaceConflictingOrder(previous);
  assert.notEqual(replacement.orderId, previous.orderId);
  assert.notEqual(replacement.accessToken, previous.accessToken);
  assert.deepEqual(readSavedOrder(previous.orderId), previous);
  assert.deepEqual(readSavedOrder(replacement.orderId), replacement);
  assert.deepEqual(prepareOrder(), replacement);
});

test("a conflict confirmation cannot overwrite an order selected by another tab", (t) => {
  mockStorage(t);
  const previous = prepareOrder();
  saveOrder(order);
  assert.throws(() => replaceConflictingOrder(previous), /другой вкладке/);
  assert.deepEqual(readSavedOrder(), order);
  assert.deepEqual(readSavedOrder(previous.orderId), previous);
});

test("replacement storage failure preserves the active old order", (t) => {
  const { storage } = mockStorage(t);
  const previous = prepareOrder();
  const write = storage.setItem;
  storage.setItem = (key, value) => {
    if (key === CONTENT_ORDER_KEY) throw new Error("storage quota");
    write(key, value);
  };
  assert.throws(() => replaceConflictingOrder(previous), /storage quota/);
  assert.deepEqual(readSavedOrder(), previous);
  assert.deepEqual(readSavedOrder(previous.orderId), previous);
});
