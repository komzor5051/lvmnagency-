import { CONTENT_RECEIVE_PATH, ContentOrderChangedError, prepareOrder, replaceConflictingOrder, type ContentCheckoutResult, type ContentOrder } from "./content-order";

export type ContentCheckoutReady = { kind: "payment" | "receipt"; href: string };

const storageError = "Не удалось сохранить заказ в браузере. Разреши сохранение данных сайта и повтори попытку. Если ты уже оплатил, нажми «Уже оплатил» ниже.";
const statusError = "Не удалось проверить сохранённый заказ. Повтори попытку или открой его. Новый счёт не создан.";
const replacements = new WeakMap<ContentCheckoutConflict, { order?: ContentOrder; inFlight?: Promise<ContentCheckoutReady> }>();

function receiptHref(order: ContentOrder): string {
  return `${CONTENT_RECEIVE_PATH}?order=${encodeURIComponent(order.orderId)}`;
}

export class ContentCheckoutConflict extends Error {
  constructor(readonly order: ContentOrder, readonly email: string) {
    super("В этом браузере сохранён заказ с другой почтой. Открой его или оформи новый на указанную почту. Если ты уже оплатил, открой сохранённый заказ.");
    replacements.set(this, {});
  }

  get receiptHref(): string { return receiptHref(this.order); }
  get hasReplacement(): boolean { return Boolean(replacements.get(this)?.order); }
}

export async function requestContentCheckout(email: string): Promise<ContentCheckoutReady> {
  let order;
  try {
    order = prepareOrder();
  } catch {
    throw new Error(storageError);
  }
  return requestOrderCheckout(order, email.trim().toLowerCase());
}

async function requestOrderCheckout(order: ContentOrder, email: string): Promise<ContentCheckoutReady> {
  let response: Response;
  try {
    response = await fetch("/api/content-checkout/create", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...order, email }),
      signal: AbortSignal.timeout(25_000),
    });
  } catch {
    throw new Error("Сервис оплаты не ответил. Проверь соединение и повтори попытку: сохранённый заказ останется тем же.");
  }

  if (!response.ok) {
    if (response.status === 429) throw new Error("Слишком много попыток. Подожди несколько минут и повтори.");
    if (response.status === 409) {
      const result = await response.json().catch(() => null);
      if (result?.error === "order_conflict") throw new ContentCheckoutConflict(order, email);
    }
    throw new Error("Не удалось открыть оплату. Повтори попытку: сохранённый заказ останется тем же.");
  }

  let result: ContentCheckoutResult;
  try {
    result = await response.json() as ContentCheckoutResult;
  } catch {
    throw new Error("Не удалось получить ответ сервиса оплаты. Повтори попытку: сохранённый заказ останется тем же.");
  }

  // The same-origin proxy validates the provider URL. Keep its invoice URL intact.
  if (result.state === "pending" && result.paymentUrl) return { kind: "payment", href: result.paymentUrl };
  // Recovery credentials are already saved; never render them into an observable link.
  return { kind: "receipt", href: receiptHref(order) };
}

export async function requestReplacementContentCheckout(conflict: ContentCheckoutConflict): Promise<ContentCheckoutReady> {
  const attempt = replacements.get(conflict);
  if (!attempt) throw new Error(statusError);
  if (attempt.inFlight) return attempt.inFlight;
  attempt.inFlight = (async () => {
    if (!attempt.order) {
      let result: ContentCheckoutResult;
      try {
        const response = await fetch("/api/content-checkout/status", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify(conflict.order), signal: AbortSignal.timeout(25_000),
        });
        if (!response.ok) throw new Error(statusError);
        result = await response.json() as ContentCheckoutResult;
      } catch {
        throw new Error(statusError);
      }

      if (["paid", "creating", "uncertain"].includes(result?.state)) {
        return { kind: "receipt" as const, href: conflict.receiptHref };
      }
      if (!["pending", "failed", "expired"].includes(result?.state)) throw new Error(statusError);
      // Without a cross-tab lock, a read/write fallback cannot safely reserve
      // a replacement. Keep the existing receipt and its payable invoice.
      if (typeof navigator === "undefined" || !navigator.locks) {
        return { kind: "receipt" as const, href: conflict.receiptHref };
      }
      try {
        // Serialize confirmations in separate tabs, then compare the active
        // order again. A different tab's new order must never be overwritten.
        attempt.order = await navigator.locks.request("lvmn:content-order:replacement", () => replaceConflictingOrder(conflict.order));
      } catch (cause) {
        if (cause instanceof ContentOrderChangedError) throw cause;
        throw new Error(storageError);
      }
    }
    // Persisted credentials stay attached to this choice across network errors,
    // including when another tab changes the active-order pointer afterwards.
    return requestOrderCheckout(attempt.order, conflict.email);
  })();
  try {
    return await attempt.inFlight;
  } finally {
    attempt.inFlight = undefined;
  }
}
