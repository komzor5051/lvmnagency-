import type { Metadata } from "next";
import Link from "next/link";
import { offerAt } from "@/lib/neiroseti";
import { getProduct, TELEGRAM_URL } from "@/lib/products";
import { ThanksClient } from "./ThanksClient";

export const metadata: Metadata = {
  title: "Статус оплаты",
  robots: { index: false, follow: false },
};

// Адрес возврата после оплаты на lava.top. Сюда же lava дописывает свои
// invoiceId и status.
export default async function ThanksPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

  const productId = one(sp.product);
  const product = getProduct(productId);
  const status = one(sp.status);
  const failed = Boolean(status) && status !== "success";

  const W = { maxWidth: 900, margin: "0 auto" } as const;

  return (
    <main className="ed-service ed-wrap">
      <ThanksClient product={productId} clickId={one(sp.cid)} status={status} />
      <section className="s-sec" style={{ paddingTop: 32 }}>
        <div style={W}>
          <p className="s-small" style={{ margin: "0 0 16px" }}>{failed ? "Оплата не прошла" : "Оплата прошла"}</p>
          <h1 className="s-h2" style={{ maxWidth: "22ch" }}>
            {failed ? "Платёж не завершился" : <><em>Спасибо за покупку</em>{product && <span className="ed-order-title">{product.title}</span>}</>}
          </h1>

          {failed ? (
            <p className="s-sub">
              Проверь статус платежа в банке. Если деньги списались, напиши мне в Telegram.
            </p>
          ) : (
            <p className="s-sub">
              Чек и доступ ушли на почту, которую ты указал. Если письма нет через
              десять минут, проверь спам и напиши мне — отправлю руками.
              {productId === "neiroseti" && !offerAt(new Date()).started && " Уроки откроются 18 января."}
            </p>
          )}

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 28 }}>
            {failed && product && (
              <Link href={`/products/${productId}`} className="s-btn s-btn--green">
                Вернуться к оплате
              </Link>
            )}
            <a href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer" className="s-btn s-btn--ghost">
              Написать мне в Telegram
            </a>
            {failed && (
              <Link href="/products" className="s-btn s-btn--ghost">
                Все продукты
              </Link>
            )}
          </div>
        </div>
      </section>

      {!failed && (
        <section className="s-sec">
          <div style={W}>
            <h2 className="s-h2">Что <span className="s-kw">дальше</span></h2>
            <div style={{ display: "grid", gap: 10, marginTop: 32, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 1fr))" }}>
              <div className="s-card" style={{ display: "flex", flexDirection: "column", gap: 24, justifyContent: "space-between" }}>
                <h3 className="s-h3">Разобрать твою задачу за час</h3>
                <div>
                  <Link href="/products/consultation" className="s-btn">Консультация</Link>
                </div>
              </div>
              <div className="s-card s-card--green" style={{ display: "flex", flexDirection: "column", gap: 24, justifyContent: "space-between" }}>
                <h3 className="s-h3">Клуб СИСТЕМА навсегда</h3>
                <div>
                  <Link href="/system" className="s-btn s-btn--dark">Про клуб</Link>
                </div>
              </div>
            </div>
            <p className="s-body" style={{ margin: "24px 0 0" }}>
              Или напиши в{" "}
              <a href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer" className="s-link">Telegram</a>
              {" "}— подскажу, с чего начать.
            </p>
          </div>
        </section>
      )}
    </main>
  );
}
