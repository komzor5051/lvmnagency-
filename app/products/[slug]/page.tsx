import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProduct, visibleProducts, type Product } from "@/lib/products";
import { BuyAction } from "../BuyAction";
import { productExtras } from "../content";
import { TrackedLink } from "@/components/bento/TrackedLink";
import { Vsl } from "@/components/products/Vsl";
import { SystemMap } from "@/components/products/SystemMap";
import { StickyBuy } from "@/components/products/StickyBuy";
import { ConsultCover } from "@/components/site/ConsultCover";
import { SITE_URL } from "@/lib/site";
import { jsonLd } from "@/lib/json-ld";
import "../products.css";

// Последнее слово названия продукта — ключевое: рукописным курсивом, как в заголовках сайта.
function KeyTitle({ text }: { text: string }) {
  const i = text.lastIndexOf(" ");
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i + 1)}
      <span className="s-kw">{text.slice(i + 1)}</span>
    </>
  );
}

const siteUrl = SITE_URL;

const typeLabels: Record<Product["type"], string> = {
  consultation: "консультация",
  digital: "цифровой продукт",
  service: "услуга",
  "coming-soon": "скоро",
};

// A downloadable guide is a Product; everything delivered as work with a person
// is a Service. Both hang an Offer with the real price so answer engines can
// state what this costs instead of guessing from page copy.
function productSchema(product: Product) {
  const url = `${siteUrl}/products/${product.id}`;
  const isGoods = product.type === "digital";

  const offer =
    product.price === null
      ? {
          "@type": "Offer",
          url,
          availability: "https://schema.org/PreOrder",
          priceCurrency: "RUB",
        }
      : {
          "@type": "Offer",
          url,
          price: product.price,
          priceCurrency: "RUB",
          availability: "https://schema.org/InStock",
          seller: { "@id": `${siteUrl}/#business` },
        };

  return {
    "@context": "https://schema.org",
    "@type": isGoods ? "Product" : "Service",
    "@id": `${url}#offer`,
    name: product.seoTitle ?? product.title,
    description: product.tagline,
    url,
    inLanguage: "ru",
    ...(isGoods
      ? { brand: { "@id": `${siteUrl}/#business` } }
      : {
          provider: { "@id": `${siteUrl}/#business` },
          serviceType: typeLabels[product.type],
          areaServed: "Worldwide",
        }),
    ...(product.vsl
      ? {
          video: {
            "@type": "VideoObject",
            name: product.vsl.title,
            thumbnailUrl: `${siteUrl}${product.vsl.poster}`,
            embedUrl: product.vsl.embedUrl,
            uploadDate: "2026-09-02",
          },
        }
      : {}),
    offers: offer,
  };
}

function faqSchema(product: Product) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${siteUrl}/products/${product.id}#faq`,
    mainEntity: (product.faq ?? []).map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
}

export function generateStaticParams() {
  // personal-program рендерит своя папка app/products/personal-program.
  return visibleProducts.map((p) => ({ slug: p.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) return {};

  const title = product.seoTitle ?? product.title;
  const description = product.tagline;
  const url = `${siteUrl}/products/${product.id}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      type: "website",
      url,
      locale: "ru_RU",
    },
  };
}

export default async function ProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { slug } = await params;
  const { locked } = await searchParams;
  const product = getProduct(slug);
  if (!product || product.hidden) notFound();

  const extra = productExtras[product.id];

  return (
    <div className="pr-page">
      <main>
        <section className="s-sec pr-top">
          <div className="pr-in">
            <nav aria-label="Хлебные крошки">
              <Link href="/products" className="pr-back">
                &larr; Все форматы
              </Link>
            </nav>

            {locked && (
              <p className="s-deal" style={{ marginTop: 16 }}>
                Похоже, ты перешёл по неполной ссылке. Оформи покупку — доступ придёт на
                почту, либо напиши в Telegram, если уже оплатил.
              </p>
            )}

            <div className="pr-hero">
              <header>
                <h1 className="s-h1 pr-title">
                  <KeyTitle text={product.title} />
                </h1>
                <p className="s-lead pr-lead">{extra?.heroLead ?? product.tagline}</p>
                {extra?.heroPoints?.length ? (
                  <ul className="s-list">
                    {extra.heroPoints.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                ) : null}
              </header>
              <aside className="s-card pr-buy" id={product.id === "kontent-za-vecher" ? "content-checkout" : undefined}>
                <span className="s-small">Стоимость</span>
                <p className="s-price" style={{ margin: 0 }}>{product.priceLabel}</p>
                {extra?.deal ? <p className="s-deal" style={{ margin: 0 }}>{extra.deal}</p> : null}
                <div className="pr-buy-btns">
                  <BuyAction product={product} />
                </div>
                <p className="s-small">Без скрытых условий. Детали формата ниже.</p>
              </aside>
            </div>

            {product.id === "consultation" ? (
              <div className="pr-cover">
                <ConsultCover />
              </div>
            ) : product.vsl ? (
              <div className="pr-vsl">
                <Vsl product={product} />
              </div>
            ) : extra?.heroImage ? (
              <div className="pr-cover">
                <picture>
                  {extra.heroImage.mobile && (
                    <source
                      media="(max-width: 767px)"
                      srcSet={extra.heroImage.mobile.src}
                      width={extra.heroImage.mobile.width}
                      height={extra.heroImage.mobile.height}
                    />
                  )}
                  <img
                    src={extra.heroImage.src}
                    width={extra.heroImage.width}
                    height={extra.heroImage.height}
                    alt={extra.heroImage.alt}
                  />
                </picture>
              </div>
            ) : extra?.toc ? null : (
              product.cover && (
                <div className="pr-cover">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={product.cover.src} width={product.cover.width} height={product.cover.height} alt="" />
                </div>
              )
            )}
          </div>
        </section>

        {extra?.toc?.length ? (
          <section className="s-sec" id="toc">
            <div className="pr-in">
              <h2 className="s-h2">Что <span className="s-kw">внутри</span> по главам</h2>
              <div className="pr-toc pr-grid--3 pr-grid">
                {extra.toc.map((part, pi) => (
                  <div key={part.title} className="s-card pr-toc-part">
                    <p className="s-small">Часть {pi + 1}</p>
                    <h3 className="s-h3">{part.title}</h3>
                    <ol className="pr-toc-list">
                      {part.chapters.map((c) => (
                        <li key={c.title} className="pr-toc-row">
                          <span className="pr-toc-mark" aria-hidden="true">{c.mark}</span>
                          <span>
                            <span className="pr-toc-name">{c.title}</span>
                            <span className="pr-toc-desc">{c.desc}</span>
                          </span>
                          <span className="pr-toc-page">{c.page}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        {extra?.outcomes?.length ? (
          <section className="s-sec">
            <div className="pr-in">
              <h2 className="s-h2">Чему <span className="s-kw">научишься</span></h2>
              <ul className="s-list pr-list-cols" style={{ marginTop: 40 }}>
                {extra.outcomes.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
          </section>
        ) : null}

        {extra?.map && (
          <section className="s-sec">
            <div className="pr-in">
              <h2 className="s-h2">{extra.map.center}</h2>
              <p className="s-sub">{extra.map.caption}</p>
              <div className="pr-map">
                <SystemMap map={extra.map} />
              </div>
            </div>
          </section>
        )}

        {extra && (
          <section className="s-sec">
            <div className="pr-in pr-cols">
              <div>
                <h2 className="s-h3">Для кого</h2>
                <ul className="s-list">
                  {extra.forWhom.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h2 className="s-h3">Что внутри</h2>
                <ul className="s-list">
                  {extra.inside.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        )}

        <section className="s-sec">
          <div className="pr-in pr-split">
            <h2 className="s-h2">Подробно</h2>
            <div className="pr-text">
              {product.description.map((p) => (
                <p key={p} className="s-body">{p}</p>
              ))}
            </div>
          </div>
        </section>

        {product.faq?.length ? (
          <section className="s-sec">
            <div className="pr-in">
              <h2 className="s-h2">Что обычно спрашивают</h2>
              <div className="pr-faq">
                {product.faq.map((f) => (
                  <details key={f.q}>
                    <summary>{f.q}</summary>
                    <p className="s-body">{f.a}</p>
                  </details>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        <section className="s-sec">
          <div className="pr-in">
            <div className="s-card pr-final">
              <h2 className="s-h2 pr-title">{product.title}</h2>
              <div className="pr-buy">
                <p className="s-price" style={{ margin: 0 }}>{product.priceLabel}</p>
                {extra?.deal ? <p className="s-deal" style={{ margin: 0 }}>{extra.deal}</p> : null}
                <div className="pr-buy-btns">
                  <BuyAction product={product} />
                </div>
              </div>
            </div>
          </div>
        </section>

        {product.nextStep && (
          <section className="s-sec">
            <div className="pr-in">
              <TrackedLink
                href={product.nextStep.href ?? `/products/${product.nextStep.slug}`}
                event="funnel_bridge_click"
                eventProps={{ from: product.id, to: product.nextStep.slug }}
                className="s-card pr-next"
              >
                <span className="s-small">Что дальше</span>
                <h3 className="s-h3">{product.nextStep.label}</h3>
                <p className="s-body">{product.nextStep.text}</p>
                <span className="s-link" aria-hidden="true">Открыть &rarr;</span>
              </TrackedLink>
            </div>
          </section>
        )}
      </main>
      {product.buy.kind === "lava" && product.buy.url ? (
        <StickyBuy
          href={product.buy.url}
          label={product.cta?.buy ?? "Оформить"}
          price={product.priceLabel}
          product={product.id}
        />
      ) : null}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(productSchema(product)) }}
      />
      {product.faq && product.faq.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd(faqSchema(product)) }}
        />
      )}
    </div>
  );
}
