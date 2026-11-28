import type { Metadata } from "next";
import Link from "next/link";
import { getProduct, systemTile } from "@/lib/products";
import { SITE_URL } from "@/lib/site";
import { jsonLd } from "@/lib/json-ld";
import { TrackedLink } from "@/components/bento/TrackedLink";
import "./products.css";

const siteUrl = SITE_URL;

// One catalogue entry per format, so an assistant asked "what does Влад Лямин
// sell and for how much" can answer from a single page.
// Клуб живёт на /system, поэтому в каталоге он отдельной плиткой systemTile.
const products = [
  { ...systemTile, url: systemTile.href },
  { ...getProduct("kontent-za-vecher")!, url: "/products/kontent-za-vecher" },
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
  title: "Продукты: Контент с ИИ за вечер, клуб СИСТЕМА, консультация",
  description:
    "«Контент с ИИ за вечер» за 790 ₽, клуб СИСТЕМА за 10 000 ₽ один раз и консультация 1:1 за 3850 ₽.",
  alternates: { canonical: `${siteUrl}/products` },
  openGraph: {
    title: "Продукты — Влад Лямин",
    description: "«Контент с ИИ за вечер» — 790 ₽, клуб СИСТЕМА и консультация 1:1.",
    type: "website",
    url: `${siteUrl}/products`,
    locale: "ru_RU",
  },
};

// Тип спреда, текст CTA и форма кнопки — не в lib/products.ts (у audit/course
// нет поля cta), поэтому заданы здесь по макету.
const spreads = [
  { id: "system", type: "Клуб", href: "/system", cta: "Занять место", solid: true },
  { id: "kontent-za-vecher", type: "PDF и папка", href: "/products/kontent-za-vecher", cta: "Посмотреть состав", solid: true },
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
    tag: "Ведёшь свой контент",
    title: "Контент с ИИ за вечер — 790 ₽",
    text: "14 команд для контента и 7 для монтажа рилсов. Профиль голоса, план на 4 недели и установка Claude Code или Codex. PDF и ZIP приходят в @lyaminvaibot.",
    href: "/products/kontent-za-vecher",
    label: "К составу продукта",
  },
  {
    tag: "Хочешь расти не один",
    title: "СИСТЕМА",
    text: "Клуб: каждый месяц один блок твоей работы и одна цель с цифрой. Задание каждую неделю, созвон по воскресеньям, люди рядом.",
    href: "/system",
    label: "К клубу",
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
  { title: "Пишешь контент и монтируешь рилсы", text: "«Контент с ИИ за вечер»: PDF и папка за 790 ₽." },
  { title: "Хочешь расти вместе с людьми", text: `клуб СИСТЕМА, ${systemTile.priceLabel}, доступ навсегда.` },
  { title: "Есть конкретная задача", text: "час консультации, запускаем её на созвоне." },
];

const faq = [
  {
    title: "Как проходит оплата?",
    body: "Оплата проходит через lava.top. «Контент с ИИ за вечер» — PDF и ZIP за 790 ₽. После подтверждения оплаты открой @lyaminvaibot по кнопке на странице получения и нажми Start. В письме от Lava есть инструкция для скачивания из «Моих покупок». После оплаты клуба бот выдаёт доступ в канал и чат. После оплаты консультации напиши мне в Telegram: согласуем время.",
  },
  {
    title: "Что если задача окажется не твоей?",
    body: "Скажу сразу и не возьму. Мне невыгодно браться за то, где эффект не считается: такие проекты не работают и не превращаются в кейс.",
  },
  {
    title: "Подписки на ChatGPT, Claude и Codex входят в цену?",
    body: "790 ₽ — цена PDF и ZIP. Подписки на ChatGPT, Claude и Codex в неё не входят. Основные главы можно проходить в чате. Для монтажа потребуется установить Claude Code или Codex, Whisper и ffmpeg. Инструкции для Mac и Windows есть в гайде.",
  },
];

export default function ProductsPage() {
  return (
    <div className="pr-page">
      <main>
        <section className="s-sec pr-top">
          <div className="pr-in">
            <p className="pr-kicker">Продукты · 3 формата</p>
            <h1 className="s-h1">Мои <span className="s-kw">продукты</span></h1>
            <p className="s-lead pr-lead">
              «Контент с ИИ за вечер», клуб СИСТЕМА и час один на один. Форматы независимы: начать можно с любого
              и остановиться на нём же.
            </p>
            <div className="pr-rows">
              {start.map((s) => (
                <p key={s.title} className="s-body">
                  <b>{s.title}</b> — {s.text}
                </p>
              ))}
            </div>
          </div>
        </section>

        <section className="s-sec">
          <div className="pr-in">
            <div className="pr-grid pr-grid--3" style={{ marginTop: 0 }}>
              {spreads.map((cfg, i) => {
                const product = cfg.id === "system" ? systemTile : getProduct(cfg.id)!;
                return (
                  <TrackedLink
                    key={cfg.id}
                    href={cfg.href}
                    className="s-card pr-tile"
                    event="product_tile_click"
                    eventProps={{ product: cfg.id, position: i + 1, section: "products_page" }}
                  >
                    <span className="s-small">{cfg.type}</span>
                    <h2 className="s-h3">{product.title}</h2>
                    <p className="s-body">{product.tagline}</p>
                    <div className="pr-tile-meta">
                      <span className="s-price">{product.priceLabel}</span>
                      <span className="s-small">{product.meta}</span>
                    </div>
                    <span className="s-btn">{cfg.cta}</span>
                  </TrackedLink>
                );
              })}
            </div>
          </div>
        </section>

        <section className="s-sec">
          <div className="pr-in">
            <h2 className="s-h2">Три <span className="s-kw">ситуации</span> и что брать в каждой</h2>
            <div className="pr-grid pr-grid--3">
              {pick.map((item) => (
                <div key={item.tag} className="s-card pr-pick">
                  <span className="s-small">{item.tag}</span>
                  <h3 className="s-h3">{item.title}</h3>
                  <p className="s-body">{item.text}</p>
                  <Link href={item.href} className="s-link">
                    {item.label} &rarr;
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="s-sec">
          <div className="pr-in pr-split">
            <h2 className="s-h2">Оплата, выдача и что будет, если формат не подойдёт</h2>
            <div className="pr-faq" style={{ marginTop: 0 }}>
              {faq.map((item) => (
                <details key={item.title}>
                  <summary>{item.title}</summary>
                  <p className="s-body">{item.body}</p>
                </details>
              ))}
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
