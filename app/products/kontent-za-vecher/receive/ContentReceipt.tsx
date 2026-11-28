"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CONTENT_RECEIVE_PATH, canReplaceOrder, orderFromFragment, readSavedOrder, replaceUnpaidOrder, saveOrder, type ContentOrder, type ContentCheckoutResult } from "@/lib/content-order";
import "@/components/checkout/content-checkout.css";

export function ContentReceipt() {
  const [order, setOrder] = useState<ContentOrder | null>(null);
  const [result, setResult] = useState<ContentCheckoutResult | null>(null);
  const [busy, setBusy] = useState(true);
  const [message, setMessage] = useState("");
  const checking = useRef(false);

  const check = useCallback(async (credentials: ContentOrder) => {
    if (checking.current) return;
    checking.current = true;
    setBusy(true);
    try {
      const response = await fetch("/api/content-checkout/status", {
        method: "POST", headers: { "Content-Type": "application/json" }, cache: "no-store",
        body: JSON.stringify(credentials), signal: AbortSignal.timeout(25_000),
      });
      if (!response.ok) throw new Error(response.status === 404
        ? "Не удалось найти заказ по этой ссылке. Если ты уже оплатил, напиши Владу — повторно платить не нужно."
        : "Проверка оплаты временно недоступна. Подожди и нажми «Проверить оплату».");
      setResult(await response.json() as ContentCheckoutResult);
      setMessage("");
    } catch (cause) {
      setMessage(cause instanceof Error && cause.name !== "TimeoutError" ? cause.message : "Проверка заняла больше времени. Повтори её через минуту.");
    } finally {
      checking.current = false;
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    // Leave this credential-bearing document with a full navigation, including
    // shared Next.js navigation links. Browser Back must restore a document
    // where analytics was never initialized, not an instrumented SPA route.
    const leavePrivately = (event: MouseEvent) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = event.target instanceof Element ? event.target.closest("a") : null;
      if (!anchor || anchor.target === "_blank") return;
      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin || url.pathname === CONTENT_RECEIVE_PATH) return;
      event.preventDefault();
      event.stopPropagation();
      window.location.assign(url.href);
    };
    document.addEventListener("click", leavePrivately, true);
    return () => document.removeEventListener("click", leavePrivately, true);
  }, []);

  useEffect(() => {
    const fromLink = orderFromFragment(window.location.hash);
    const saved = fromLink ?? readSavedOrder(new URLSearchParams(window.location.search).get("order"));
    if (saved) {
      // Keep the credential in this browser, remove it before displaying links.
      try { saveOrder(saved); window.history.replaceState(null, "", `${CONTENT_RECEIVE_PATH}?order=${saved.orderId}`); } catch { /* The current link remains a recovery path if storage is unavailable. */ }
      // Browser credentials are an external system, unavailable during SSR.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setOrder(saved);
      void check(saved);
    } else {
      setBusy(false);
    }
  }, [check]);

  useEffect(() => {
    if (!order || (result?.state !== "pending" && result?.state !== "creating") || message) return;
    let attempts = 0;
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible" && attempts++ < 12) void check(order);
      if (attempts >= 12) window.clearInterval(timer);
    }, 10_000);
    return () => window.clearInterval(timer);
  }, [order, result?.state, message, check]);

  const paid = result?.state === "paid" && Boolean(result.claimUrl);
  const title = paid ? "Материалы готовы к получению" : !order && !busy ? "Найдём твою покупку" : result?.state === "uncertain" ? "Уточняем статус заказа" : result?.state === "expired" || result?.state === "failed" ? "Оплата не подтверждена" : "Проверяем оплату";
  return (
    <div className="content-receive ph-no-capture ym-disable-keys">
      <p className="s-small">Контент с ИИ за вечер · 790 ₽</p>
      <h1 className="s-h2" aria-live="polite" aria-atomic="true">{title}</h1>
      <p className="s-sub">{paid
        ? "Оплата подтверждена. Открой бота по кнопке ниже и нажми Start. В этот Telegram-аккаунт придут сообщение, PDF и ZIP."
        : !order && !busy
          ? "Открой страницу получения в том браузере, где оформлял заказ. Если покупал через @lyaminvaibot, вернись в бот. Если ссылка потерялась, напиши Владу и приложи чек."
          : result?.state === "uncertain"
            ? "Сервис не подтвердил создание счёта. Если ты уже оплатил, повторно платить не нужно. Напиши Владу и приложи чек."
            : result?.state === "expired" || result?.state === "failed"
              ? "Счёт не завершён или ссылка истекла. Если деньги списались, напиши Владу и приложи чек — повторно платить не нужно."
              : "Обычно подтверждение приходит после оплаты через Lava. Эта страница проверяет заказ автоматически. Если ты ещё не оплатил, можно вернуться к тому же счёту."}</p>
      {message && <p role="alert" className="s-body">{message}</p>}
      <div className="content-receive-actions">
        {paid && <a className="s-btn" href={result!.claimUrl} rel="noreferrer">Получить PDF и ZIP в Telegram</a>}
        {!paid && result?.state === "pending" && result.paymentUrl && <a className="s-btn" href={result.paymentUrl} rel="noreferrer">Вернуться к оплате</a>}
        {!paid && order && <button className="s-btn s-btn--ghost" disabled={busy} onClick={() => void check(order)}>{busy ? "Проверяю…" : "Проверить оплату"}</button>}
        {order && result && canReplaceOrder(result.state) && <button className="s-btn s-btn--ghost" onClick={() => {
          try { replaceUnpaidOrder(order, result.state); window.location.assign("/products/kontent-za-vecher"); }
          catch { setMessage("Не удалось сохранить заказ. Напиши Владу — он поможет с покупкой."); }
        }}>Я не оплатил — оформить заново</button>}
        <a className="s-btn s-btn--ghost" href="https://t.me/lyaminvl" rel="noreferrer">Помощь с покупкой</a>
      </div>
      <p className="s-small" style={{ marginTop: 28 }}>Файлы останутся в переписке с @lyaminvaibot. Персональную ссылку получения используй только в своём Telegram-аккаунте.</p>
      {/* Full document navigation prevents analytics from surviving Back. */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <p><a className="s-link" href="/products/kontent-za-vecher">О продукте</a></p>
    </div>
  );
}
