"use client";

import { useEffect, useId, useState, type FormEvent } from "react";
import { CONTENT_RECEIVE_PATH } from "@/lib/content-order";
import { requestContentCheckout, type ContentCheckoutReady } from "@/lib/content-checkout-client";
import "./content-checkout.css";

export function ContentCheckout() {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [slow, setSlow] = useState(false);
  const [ready, setReady] = useState<ContentCheckoutReady | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!ready) return;
    let nextFrame = 0;
    // Paint the retry button before leaving, so a stalled navigation or
    // browser Back never strands the buyer on a disabled submit button.
    const frame = requestAnimationFrame(() => {
      nextFrame = requestAnimationFrame(() => {
        try {
          window.location.assign(ready.href);
        } catch {
          setError("Автоматический переход не сработал. Нажми кнопку выше, чтобы продолжить.");
        }
      });
    });
    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(nextFrame);
    };
  }, [ready]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || ready) return;
    setBusy(true);
    setSlow(false);
    setError("");
    const slowTimer = window.setTimeout(() => setSlow(true), 5_000);
    try {
      setReady(await requestContentCheckout(email));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Не удалось открыть оплату. Повтори попытку: сохранённый заказ останется тем же.");
    } finally {
      window.clearTimeout(slowTimer);
      setSlow(false);
      setBusy(false);
    }
  }

  return (
    <div className="content-checkout ph-no-capture ym-disable-keys" data-sticky-hide>
      {!open ? <button className="s-btn" onClick={() => setOpen(true)}>Купить за 790 ₽</button> : (
        <form onSubmit={submit}>
          <label htmlFor={id}>Почта для чека</label>
          <input id={id} type="email" autoComplete="email" required maxLength={200}
            autoFocus value={email} disabled={busy} readOnly={Boolean(ready)} onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com" aria-describedby={`${id}-delivery`} />
          <p id={`${id}-delivery`} className="s-small">Оплата — через Lava. После оплаты открой @lyaminvaibot по кнопке на сайте и нажми Start: бот пришлёт PDF и ZIP.</p>
          {ready ? <>
            <p className="s-small" role="status">{ready.kind === "payment" ? "Счёт готов. Если страница Lava не открылась, нажми кнопку ниже." : "Заказ найден. Если переход не сработал, открой страницу получения ниже."}</p>
            {/* Keep the personal invoice URL out of DOM snapshots and link analytics. */}
            <button className="s-btn" type="button" onClick={() => window.location.assign(ready.href)}>{ready.kind === "payment" ? "Открыть оплату · 790 ₽" : "Открыть страницу получения"}</button>
          </> : <button className="s-btn" type="submit" disabled={busy}>{busy ? "Создаём счёт…" : "Перейти к оплате · 790 ₽"}</button>}
          {busy && slow && <p className="s-small" role="status">Счёт ещё готовится. Повторно отправлять форму не нужно.</p>}
          {error && <p className="content-checkout-error" role="alert">{error}</p>}
        </form>
      )}
      <a className="s-link" href={CONTENT_RECEIVE_PATH}>Уже оплатил — получить материалы</a>
      <a className="s-link" href="https://t.me/lyaminvaibot?start=kontent-za-vecher" target="_blank" rel="noopener noreferrer">Купить через Telegram</a>
    </div>
  );
}
