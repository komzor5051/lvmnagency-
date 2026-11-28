"use client";

// Buy action for /products: белая s-btn для оплаты, s-btn--ghost для второй
// кнопки, s-link для запасного пути в Telegram.
// Clicks that lead to lava.top fire checkout_redirect {product}.

import Link from "next/link";
import { TELEGRAM_URL, telegramHref, type Product } from "@/lib/products";
import { WaitlistForm } from "@/components/products/WaitlistForm";
import { track } from "@/lib/analytics";
import { CheckoutButton } from "@/components/checkout/CheckoutButton";
import { LAVA_OFFERS } from "@/lib/lava-offers";
import { ContentCheckout } from "@/components/checkout/ContentCheckout";

export function BuyAction({ product }: { product: Product }) {
  const { buy } = product;

  if (product.id === "kontent-za-vecher") return <ContentCheckout />;

  if (buy.kind === "lava-widget") {
    // lava.top embedded pay button — buyer pays without leaving the site.
    return (
      <iframe
        title="Оплата — Lava.top"
        src={buy.src}
        className="block w-full"
        style={{ border: "none", height: 54 }}
      />
    );
  }

  if (buy.kind === "lava" && buy.url && product.foreignPrice) {
    // Две валюты — две кнопки: lava принимает одну валюту на счёт.
    // Рубли идут через российские карты, евро — через зарубежные.
    const foreign = product.foreignPrice;
    // CHECKOUT_VIA_API: счёт через POST /api/v3/invoice (почта на сайте, UTM в
    // вебхуке). 2026-10-11 lava отвечала 500 K0000 на любой счёт этого оффера,
    // поэтому пока прямые ссылки с ?currency=. Починят — включить true.
    const CHECKOUT_VIA_API = false;
    if (CHECKOUT_VIA_API && LAVA_OFFERS[product.id]) {
      return (
        <>
          <CheckoutButton
            productId={product.id}
            fallbackUrl={buy.url}
            section="product_page"
            currency="RUB"
            className="s-btn"
            label={`Картой РФ · ${product.priceLabel}`}
          />
          <CheckoutButton
            productId={product.id}
            fallbackUrl={buy.url.replace(/currency=[A-Z]+/, `currency=${foreign.currency}`)}
            section="product_page"
            currency={foreign.currency}
            className="s-btn s-btn--ghost"
            label={`Зарубежной картой · ${foreign.label}`}
          />
        </>
      );
    }
    return (
      <>
        <a
          href={buy.url}
          target="_blank"
          rel="noopener noreferrer"
          className="s-btn"
          onClick={() => track("checkout_redirect", { product: product.id, currency: "RUB" })}
        >
          {`Картой РФ · ${product.priceLabel}`}
        </a>
        <a
          href={buy.url.replace(/currency=[A-Z]+/, `currency=${foreign.currency}`)}
          target="_blank"
          rel="noopener noreferrer"
          className="s-btn s-btn--ghost"
          onClick={() => track("checkout_redirect", { product: product.id, currency: foreign.currency })}
        >
          {`Зарубежной картой · ${foreign.label}`}
        </a>
        <a
          href={telegramHref(product)}
          target="_blank"
          rel="noopener noreferrer"
          className="s-link"
          onClick={() => track("telegram_click", { product: product.id })}
        >
          Написать мне в Telegram
        </a>
      </>
    );
  }

  if (buy.kind === "lava") {
    if (buy.url) {
      // Оплата + прямой контакт: часть людей хочет сначала спросить, а не платить вслепую.
      return (
        <>
          <a
            href={buy.url}
            target="_blank"
            rel="noopener noreferrer"
            className="s-btn"
            onClick={() => track("checkout_redirect", { product: product.id })}
          >
            {product.cta?.buy ?? "Оформить"}
          </a>
          <a
            href={telegramHref(product)}
            target="_blank"
            rel="noopener noreferrer"
            className="s-btn s-btn--ghost"
            onClick={() => track("telegram_click", { product: product.id })}
          >
            Написать мне в Telegram
          </a>
        </>
      );
    }
    // Checkout not configured yet — degrade to the manual Telegram channel.
    return (
      <a
        href={TELEGRAM_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="s-link"
      >
        {product.cta?.fallback ?? "Написать в Telegram"}
      </a>
    );
  }

  if (buy.kind === "form") {
    return (
      <Link href={buy.url} className="s-btn">
        Оставить заявку
      </Link>
    );
  }

  return <WaitlistForm />;
}
