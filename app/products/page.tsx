import type { Metadata } from "next";
import Link from "next/link";
import { getProduct, systemTile } from "@/lib/products";
import { SITE_URL } from "@/lib/site";
import { jsonLd } from "@/lib/json-ld";
import { Accordion, Crosshair } from "@/components/kalka/Interactive";
import { TrackedLink } from "@/components/bento/TrackedLink";
import "./products-kalka.css";

const siteUrl = SITE_URL;

// One catalogue entry per format, so an assistant asked "what does Влад Лямин
// sell and for how much" can answer from a single page.
// В линейке три формата (решение 11.10): клуб СИСТЕМА, гайд и консультация.
// Клуб живёт на /system, поэтому в каталоге он отдельной плиткой systemTile.
const products = [
  { ...systemTile, url: systemTile.href },
  { ...getProduct("guide")!, url: "/products/guide" },
  { ...getProduct("consultation")!, url: "/products/consultation" },
];

const catalogSchema = {
  "@context": "https://schema.org",
  "@type": "OfferCatalog",
  "@id": `${siteUrl}/products#catalog`,
  name: "Форматы работы с Владом Ляминым",
  url: `${siteUrl}/products`,
  inLanguage: "ru",
  provider: { "@id": `${siteUrl}/#business` },
  itemListElement: products.map((product, i) => ({
    "@type": "Offer",
    position: i + 1,
    url: `${siteUrl}${product.url}`,
    name: product.title,
    description: product.tagline.split(".")[0].trim(),
    priceCurrency: "RUB",
    ...(product.price === null
      ? { availability: "https://schema.org/PreOrder" }
      : { price: product.price, availability: "https://schema.org/InStock" }),
  })),
};

export const metadata: Metadata = {
  title: "Продукты: клуб СИСТЕМА, гайд по Claude и консультация",
  description:
    "Три формата: клуб СИСТЕМА от 2000 ₽ в месяц, гайд «Claude как рабочий инструмент» за 590 ₽ и консультация 1:1 за 3850 ₽. Начать можно с любого.",
  alternates: { canonical: `${siteUrl}/products` },
  openGraph: {
    title: "Продукты — Влад Лямин",
    description: "Клуб СИСТЕМА, гайд по Claude за 590 ₽ и консультация 1:1 за 3850 ₽.",
    type: "website",
    url: `${siteUrl}/products`,
    locale: "ru_RU",
  },
};

// Тип спреда, текст CTA и форма кнопки — не в lib/products.ts (у audit/course
// нет поля cta), поэтому заданы здесь по макету.
const spreads = [
  { id: "system", type: "Клуб", href: "/system", cta: "Занять место", solid: true },
  { id: "guide", type: "Гайд", href: "/products/guide", cta: "Получить гайд", solid: true },
  {
    id: "consultation",
    type: "1:1",
    href: "/products/consultation",
    cta: "Забронировать час",
    solid: true,
  },
] as const;

const pick = [
  {
    tag: "Хочешь расти не один",
    title: "СИСТЕМА",
    text: "Клуб: каждый месяц один блок твоей работы и одна цель с цифрой. Задание каждую неделю, созвон по воскресеньям, люди рядом.",
    href: "/system",
    label: "К клубу",
  },
  {
    tag: "Задача не сформулирована",
    title: "Гайд за 590 ₽",
    text: "Одиннадцать систем и план на сегодня, неделю и месяц. Если после него всё встало на место, дальше можно не идти.",
    href: "/products/guide",
    label: "К гайду",
  },
  {
    tag: "Есть конкретная задача",
    title: "Консультация",
    text: "Час на твою задачу, а не на теорию. Запускаем её в Claude/Codex прямо на созвоне: встреча заканчивается работающей вещью.",
    href: "/products/consultation",
    label: "Забронировать",
  },
];

const start = [
  { title: "Хочешь расти вместе с людьми", text: "клуб СИСТЕМА, 2000 ₽ в месяц для первых десяти." },
  { title: "Не знаешь, с чего начать", text: "бери гайд за 590 ₽, это самый дешёвый способ проверить." },
  { title: "Есть конкретная задача", text: "час консультации, запускаем её на созвоне." },
];

const faq = [
  {
    title: "Как проходит оплата?",
    body: "Всё оплачивается картой через lava.top. Гайд приходит сразу после оплаты. После оплаты консультации или клуба пишешь мне в Telegram: согласуем время или я присылаю доступ в канал и чат.",
  },
  {
    title: "Что если задача окажется не твоей?",
    body: "Скажу сразу и не возьму. Мне невыгодно браться за то, где эффект не считается: такие проекты не работают и не превращаются в кейс.",
  },
  {
    title: "Нужно отдельно платить за Claude/Codex?",
    body: "Да, подписка оформляется на тебя, так система остаётся твоей. Часть систем из гайда работает на бесплатном тарифе, для автоматизаций нужен платный. Оплату из России разбирает отдельное приложение в гайде.",
  },
];

export default function ProductsPage() {
  return (
    <div className="k-page">
      <Crosshair />
      <main>
        <section className="k-section">
          <div className="k-wrap">
            <p className="k-mono inline-block bg-white pr-2">Продукты · 3 формата</p>
            <h1
              data-m="lines"
              data-m-hero
              className="k-h1 mt-6"
            >
              Мои <span className="rz-mark">продукты</span>
            </h1>
            <p data-m="reveal" data-m-delay="0.5" className="k-lead mt-8 bg-white/85 py-1">
              Клуб СИСТЕМА, гайд по Claude и час один на один. Форматы независимы: начать можно с любого
              и остановиться на нём же.
            </p>

            <div data-m="stagger" className="pk-rows-note k-rows mt-14 max-w-3xl">
              {start.map((s) => (
                <div key={s.title} data-m-item className="k-row">
                  <p>
                    <b>{s.title}</b> — {s.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="k-section">
          <div className="k-wrap">
            <div data-m="stagger" className="pk-grid">
              {spreads.map((cfg, i) => {
                const product = cfg.id === "system" ? systemTile : getProduct(cfg.id)!;
                return (
                  <div key={cfg.id} data-m-item>
                    <TrackedLink
                      href={cfg.href}
                      className={`pk-card${product.price === null ? " pk-card-soon" : ""}`}
                      event="product_tile_click"
                      eventProps={{ product: cfg.id, position: i + 1, section: "products_page" }}
                    >
                      <span className="pk-card-index">{String(i + 1).padStart(2, "0")}</span>
                      <div className="pk-card-body">
                        <span className="k-mono !text-[#15161a]">{cfg.type}</span>
                        <h3 className="pk-card-title font-heading text-2xl font-bold tracking-[-0.02em]">
                          {product.title}
                        </h3>
                        <p className="pk-card-tag">{product.tagline}</p>
                        <div className="pk-card-meta">
                          <span className="pk-card-price">
                            {product.priceLabel}
                            <small>{product.meta}</small>
                          </span>
                          <span className={`k-btn${cfg.solid ? " k-btn--solid" : ""}`}>{cfg.cta}</span>
                        </div>
                      </div>
                    </TrackedLink>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="k-section">
          <div className="k-wrap">
            <p className="k-mono inline-block bg-white pr-2">Как выбрать</p>
            <h2 data-m="lines" className="k-h2 mt-5">
              Три ситуации и что брать в каждой
            </h2>
            <div data-m="stagger" className="pk-pick mt-14">
              {pick.map((item) => (
                <div key={item.tag} data-m-item>
                  <span className="k-mono !text-[#15161a]">{item.tag}</span>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                  <Link href={item.href} className="k-mono !text-[#15161a] underline underline-offset-4">
                    {item.label} &rarr;
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="k-section">
          <div className="k-wrap">
            <div className="grid gap-10 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
              <div>
                <p className="k-mono inline-block bg-white pr-2">Вопросы</p>
                <h2 data-m="lines" className="k-h2 mt-5">
                  Оплата, выдача и что будет, если формат не подойдёт
                </h2>
              </div>
              <div data-m="stagger">
                <Accordion items={faq} />
              </div>
            </div>
          </div>
        </section>
      </main>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(catalogSchema) }}
      />
    </div>
  );
}
