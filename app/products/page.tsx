import type { Metadata } from "next";
import { Artwork, Marks } from "@/components/commerce/Artwork";
import "@/components/commerce/commerce.css";
import { getProduct, systemTile } from "@/lib/products";
import { SITE_URL } from "@/lib/site";
import { jsonLd } from "@/lib/json-ld";
import { TrackedLink } from "@/components/bento/TrackedLink";
import "./products.css";
import { Arrow } from "@/components/editorial-home/Arrow";

const siteUrl = SITE_URL;

// One catalogue entry per format, so an assistant asked "what does Влад Лямин
// sell and for how much" can answer from a single page.
// Клуб живёт на /system, поэтому в каталоге он отдельной плиткой systemTile.
const products = [
  { ...getProduct("guide")!, url: "/products/guide" },
  { ...getProduct("kontent-za-vecher")!, url: "/products/kontent-za-vecher" },
  { ...getProduct("consultation")!, url: "/products/consultation" },
  { ...systemTile, url: systemTile.href },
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

const options: Record<string, { goal: string; note: string; cta: string }> = {
  guide: {
    goal: "Освоить Claude",
    note: "Начни с настройки Claude. Собери базу знаний и научи его работать с твоими файлами. Внутри 128 страниц и AI-версия гайда.",
    cta: "Смотреть главы",
  },
  "kontent-za-vecher": {
    goal: "Писать и монтировать",
    note: "Собери план на 4 недели из своих заметок. В гайде 14 команд для постов и сценариев, ещё 7 — для монтажа рилсов.",
    cta: "Посмотреть состав",
  },
  consultation: {
    goal: "Разобрать одну задачу",
    note: "На созвоне запустим твою задачу в Claude или Codex. Работаем с твоими файлами. Запись остаётся у тебя.",
    cta: "Забронировать час",
  },
  system: {
    goal: "Учиться в сообществе",
    note: "Каждый месяц берём одну тему. По понедельникам выходит урок, по воскресеньям встречаемся в эфире. Доступ навсегда.",
    cta: "Изучить программу",
  },
};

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
    <div className="pr-page commerce ed-wrap">
      <main>
        <section className="cm-intro">
          <div>
            <p className="cm-caption">4 формата работы</p>
            <h1 className="s-h1">Мои <span className="s-kw">продукты</span></h1>
          </div>
          <Marks names={["Claude", "Codex", "Obsidian", "Telegram"]} />
        </section>
        <div className="cm-shelf">
          {products.map((product, i) => {
            const option = options[product.id];
            return (
              <TrackedLink
                key={product.id}
                href={product.url}
                className="cm-row"
                event="product_tile_click"
                eventProps={{ product: product.id, position: i + 1, section: "products_page" }}
              >
                <Artwork id={product.id} />
                <div>
                  <p className="cm-caption">{option.goal}</p>
                  <h2 className="s-h3">{product.title}</h2>
                  <p className="s-body">{option.note}</p>
                </div>
                <div className="cm-decision">
                  <span className="s-price">{product.priceLabel}</span>
                  <span className="s-btn">{option.cta} <Arrow /></span>
                </div>
              </TrackedLink>
            );
          })}
        </div>
        <section className="s-sec">
          <div className="pr-in pr-split">
            <h2 className="s-h2">Перед <span className="s-kw">покупкой</span></h2>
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
