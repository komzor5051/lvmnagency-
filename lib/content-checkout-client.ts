import { CONTENT_RECEIVE_PATH, prepareOrder, type ContentCheckoutResult } from "./content-order";

export type ContentCheckoutReady = { kind: "payment" | "receipt"; href: string };

export async function requestContentCheckout(email: string): Promise<ContentCheckoutReady> {
  let order;
  try {
    order = prepareOrder();
  } catch {
    throw new Error("Не удалось сохранить заказ в браузере. Разреши сохранение данных сайта и повтори попытку. Если ты уже оплатил, нажми «Уже оплатил» ниже.");
  }

  let response: Response;
  try {
    response = await fetch("/api/content-checkout/create", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...order, email: email.trim().toLowerCase() }),
      signal: AbortSignal.timeout(25_000),
    });
  } catch {
    throw new Error("Сервис оплаты не ответил. Проверь соединение и повтори попытку: сохранённый заказ останется тем же.");
  }

  if (!response.ok) {
    if (response.status === 429) throw new Error("Слишком много попыток. Подожди несколько минут и повтори.");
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
  return { kind: "receipt", href: `${CONTENT_RECEIVE_PATH}?order=${encodeURIComponent(order.orderId)}` };
}
