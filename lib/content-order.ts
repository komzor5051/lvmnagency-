export const CONTENT_RECEIVE_PATH = "/products/kontent-za-vecher/receive";
export const CONTENT_ORDER_KEY = "lvmn:content-order:v1";
export type ContentOrder = { orderId: string; accessToken: string };
export type CheckoutState = "pending" | "creating" | "uncertain" | "paid" | "failed" | "expired";
export type ContentCheckoutResult = { state: CheckoutState; paymentUrl?: string; claimUrl?: string };

export function parseContentOrder(value: unknown): ContentOrder | null {
  if (!value || typeof value !== "object") return null;
  const order = value as Partial<ContentOrder>;
  if (typeof order.orderId !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(order.orderId)) return null;
  if (typeof order.accessToken !== "string" || !/^[A-Za-z0-9_-]{43}$/.test(order.accessToken)) return null;
  return { orderId: order.orderId, accessToken: order.accessToken };
}

export function orderFromFragment(hash: string): ContentOrder | null {
  const params = new URLSearchParams(hash.replace(/^#/, ""));
  return parseContentOrder({ orderId: params.get("order"), accessToken: params.get("key") });
}

export function readSavedOrder(orderId?: string | null): ContentOrder | null {
  try { return parseContentOrder(JSON.parse(localStorage.getItem(orderId ? `${CONTENT_ORDER_KEY}:${orderId}` : CONTENT_ORDER_KEY) || "null")); }
  catch { return null; }
}

export function saveOrder(order: ContentOrder): void {
  localStorage.setItem(`${CONTENT_ORDER_KEY}:${order.orderId}`, JSON.stringify(order));
  localStorage.setItem(CONTENT_ORDER_KEY, JSON.stringify(order));
}

export function canReplaceOrder(state: CheckoutState): boolean {
  return state === "failed" || state === "expired";
}

export function replaceUnpaidOrder(order: ContentOrder, state: CheckoutState): void {
  if (!canReplaceOrder(state)) throw new Error("Order may still be payable");
  // Archive the prior receipt. Never discard its recovery credential.
  localStorage.setItem(`${CONTENT_ORDER_KEY}:${order.orderId}`, JSON.stringify(order));
  if (readSavedOrder()?.orderId === order.orderId) localStorage.removeItem(CONTENT_ORDER_KEY);
}

function createOrder(): ContentOrder {
  const accessToken = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32))))
    .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  return { orderId: crypto.randomUUID(), accessToken };
}

export class ContentOrderChangedError extends Error {
  constructor() {
    super("Заказ в браузере изменился в другой вкладке. Обнови страницу и повтори попытку.");
  }
}

// Only the checkout conflict flow may call this after an explicit choice and
// a fresh status check. It does not weaken the receipt's terminal-state guard.
export function replaceConflictingOrder(previous: ContentOrder): ContentOrder {
  const assertCurrent = () => {
    const current = readSavedOrder();
    if (current?.orderId !== previous.orderId || current.accessToken !== previous.accessToken) {
      throw new ContentOrderChangedError();
    }
  };
  assertCurrent();
  localStorage.setItem(`${CONTENT_ORDER_KEY}:${previous.orderId}`, JSON.stringify(previous));
  const replacement = createOrder();
  localStorage.setItem(`${CONTENT_ORDER_KEY}:${replacement.orderId}`, JSON.stringify(replacement));
  assertCurrent();
  localStorage.setItem(CONTENT_ORDER_KEY, JSON.stringify(replacement));
  return replacement;
}

export function prepareOrder(): ContentOrder {
  const previous = readSavedOrder();
  if (previous) return previous;
  const order = createOrder();
  // Persist before the first request. A lost response must reuse this order.
  saveOrder(order);
  return order;
}

export function receiveHref(order: ContentOrder): string {
  return `${CONTENT_RECEIVE_PATH}#${new URLSearchParams({ order: order.orderId, key: order.accessToken })}`;
}
