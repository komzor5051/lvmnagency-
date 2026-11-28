"use client";

import { useId, useState, type FormEvent } from "react";
import { CONTENT_RECEIVE_PATH, prepareOrder, receiveHref, type ContentCheckoutResult } from "@/lib/content-order";
import "./content-checkout.css";

export function ContentCheckout() {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const order = prepareOrder();
      const response = await fetch("/api/content-checkout/create", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...order, email: email.trim().toLowerCase() }),
        signal: AbortSignal.timeout(25_000),
      });
      if (!response.ok) {
        if (response.status === 429) throw new Error("Слишком много попыток. Подожди несколько минут и повтори.");
        throw new Error("Не удалось открыть оплату. Повтори попытку: сохранённый заказ останется тем же.");
      }
      const result = await response.json() as ContentCheckoutResult;
      if (result.state === "pending" && result.paymentUrl) {
        window.location.assign(result.paymentUrl);
      } else {
        window.location.assign(receiveHref(order));
      }
    } catch (cause) {
      const knownMessage = cause instanceof Error && /^(Слишком много|Не удалось открыть)/.test(cause.message) ? cause.message : null;
      setError(knownMessage ?? "Не удалось открыть оплату. Разреши сохранение данных сайта и повтори попытку. Если ты уже оплатил, нажми «Уже оплатил» ниже.");
      setBusy(false);
    }
  }

  return (
    <div className="content-checkout ph-no-capture ym-disable-keys" data-sticky-hide>
      {!open ? <button className="s-btn" onClick={() => setOpen(true)}>Купить за 790 ₽</button> : (
        <form onSubmit={submit}>
          <label htmlFor={id}>Почта для чека</label>
          <input id={id} type="email" autoComplete="email" required maxLength={200}
            autoFocus value={email} disabled={busy} onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com" aria-describedby={`${id}-delivery`} />
          <p id={`${id}-delivery`} className="s-small">Оплата — через Lava. После оплаты открой @lyaminvaibot по кнопке на сайте и нажми Start: бот пришлёт PDF и ZIP.</p>
          <button className="s-btn" type="submit" disabled={busy}>{busy ? "Открываю оплату…" : "Перейти к оплате · 790 ₽"}</button>
          {error && <p className="content-checkout-error" role="alert">{error}</p>}
        </form>
      )}
      <a className="s-link" href={CONTENT_RECEIVE_PATH}>Уже оплатил — получить материалы</a>
      <a className="s-link" href="https://t.me/lyaminvaibot?start=kontent-za-vecher" target="_blank" rel="noopener noreferrer">Купить через Telegram</a>
    </div>
  );
}
