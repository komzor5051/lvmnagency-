import { getPostBySlug, getPrevNext } from "@/lib/posts";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { TableOfContents } from "@/components/table-of-contents";
import ReadingProgress from "@/components/motion/ReadingProgress";
import { CopyableCode } from "@/components/copyable-code";
import { AiContentArticleAnalytics } from "@/components/AiContentArticleAnalytics";
import { AI_CONTENT_ARTICLE_SLUG } from "@/lib/ai-content-campaign";
import { getProduct, systemTile } from "@/lib/products";
import { SITE_URL, SAME_AS } from "@/lib/site";
import { jsonLd } from "@/lib/json-ld";
import { extractFaq } from "@/lib/faq";

export const revalidate = 60;

interface Props {
  params: Promise<{ slug: string }>;
}

function readingTime(text: string): number {
  const words = text.trim().split(/\s+/).length;
  return Math.max(1, Math.round(words / 200));
}

// Detect step-by-step articles and extract HowTo steps.
// Matches headings like "Шаг 1:", "Этап 2:", "Шаг первый" (3+ steps = HowTo).
function extractHowToSteps(html: string): { name: string; text: string }[] | null {
  const stepRe = /<h[23][^>]*>((?:Шаг|Этап|Пункт|Step)\s+[\dA-Za-zА-Яа-я]+[:.][^<]*)<\/h[23]>/gi;
  const steps: { name: string; text: string }[] = [];
  let m;
  while ((m = stepRe.exec(html)) !== null) {
    const raw = m[1].replace(/<[^>]+>/g, "").trim();
    // Extract description sentence after the colon, fall back to heading text
    const colonIdx = raw.indexOf(":");
    const name = colonIdx > -1 ? raw.slice(colonIdx + 1).trim() : raw;
    steps.push({ name, text: name });
  }
  return steps.length >= 3 ? steps : null;
}

// Хосты, которые не отвечают (старый Supabase и image.vladlyamin.ru): картинки
// оттуда в рендере не показываем. Данные в базе и снимке не трогаем.
const DEAD_IMAGE_HOSTS = ["gvlpjnuaaomllagcyqez.supabase.co", "image.vladlyamin.ru"];

function isDeadImage(src: string | null | undefined): boolean {
  if (!src) return false;
  return DEAD_IMAGE_HOSTS.some((h) => src.includes(h));
}

function stripDeadImages(html: string): string {
  const hosts = DEAD_IMAGE_HOSTS.map((h) => h.replace(/\./g, "\\."));
  const hostRe = `[^>]*src=["']?https?:\\/\\/(?:${hosts.join("|")})[^>]*`;
  return html
    .replace(new RegExp(`<p>\\s*<img${hostRe}>\\s*</p>`, "gi"), "")
    .replace(new RegExp(`<img${hostRe}>`, "gi"), "");
}

// The cover image is also the first inline image in content_html. When we show
// the cover as a hero, strip that first occurrence so it isn't repeated.
function stripCoverImage(html: string, src: string | null): string {
  if (!src) return html;
  const esc = src.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pWrapped = new RegExp(`<p>\\s*<img[^>]*src="${esc}"[^>]*>\\s*</p>`, "i");
  if (pWrapped.test(html)) return html.replace(pWrapped, "");
  return html.replace(new RegExp(`<img[^>]*src="${esc}"[^>]*>`, "i"), "");
}

// Body images come from stored markdown-rendered HTML, so they carry no
// loading hints — every article shipped ~3.5 MB of PNGs eagerly. Rewriting at
// render time fixes all existing posts without a database migration.
// Applied only to in-body images; the cover above stays eager (it is the LCP).
function lazyLoadImages(html: string): string {
  return html.replace(/<img\b([^>]*)>/gi, (tag, attrs: string) => {
    let next = attrs;
    if (!/\bloading=/i.test(next)) next += ' loading="lazy"';
    if (!/\bdecoding=/i.test(next)) next += ' decoding="async"';
    return `<img${next}>`;
  });
}

// The page already renders post.title as the H1. When a generated body repeats
// the title as its own <h1>, the page ships two — demote body H1s to H2 so the
// document keeps exactly one top-level heading.
function demoteBodyH1(html: string): string {
  return html
    .replace(/<h1\b([^>]*)>/gi, "<h2$1>")
    .replace(/<\/h1>/gi, "</h2>");
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) return {};

  const blogUrl = SITE_URL;

  return {
    title: post.title,
    description: post.meta_desc ?? undefined,
    keywords: post.tags ?? undefined,
    openGraph: {
      title: post.title,
      description: post.meta_desc ?? undefined,
      type: "article",
      url: `${blogUrl}/blog/${post.slug}`,
      publishedTime: post.published_at,
      ...(!isDeadImage(post.cover_image) && post.cover_image && {
        images: [{ url: post.cover_image, width: 1200, height: 630 }],
      }),
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.meta_desc ?? undefined,
      ...(!isDeadImage(post.cover_image) && post.cover_image && { images: [post.cover_image] }),
    },
    alternates: {
      canonical: `${blogUrl}/blog/${post.slug}`,
    },
  };
}

// Ссылка в конце статьи ведёт на продукт или в Telegram. Абсолютные адреса
// vladlyamin.ru приводим к относительным, иначе блок выбирается неверно.
// Скрытый /products/codex-content-os редиректит, поэтому ведём на гайд.
// Аудит снят с продажи, а 100+ старых статей звали «написать "Аудит"» в
// Telegram. Такие ссылки и статьи без cta_url ведём на консультацию.
function normalizeCtaHref(ctaUrl: string | null): string {
  let href = ctaUrl ?? "/products/consultation";
  if (/^https?:\/\/(?:t|telegram)\.me\/lyaminvl\?text=/i.test(href) && /Аудит|%D0%90%D1%83%D0%B4%D0%B8%D1%82/i.test(href)) {
    href = "/products/consultation";
  }
  href = href.replace(/^https?:\/\/(?:www\.)?vladlyamin\.ru(?=\/|$)/i, "") || "/";
  if (href.startsWith("/products/codex-content-os")) href = "/products/guide";
  return href;
}

// Ссылки на все форматы под каждой статьёй. Боты ИИ-поиска находят страницы
// по ссылкам из статей, которые и так часто читают; до этого блока страницы
// продуктов почти не обходили ни PerplexityBot, ни Googlebot.
const workWithMe = [
  { href: "/products/consultation", label: "Консультация по Claude, час 1:1" },
  { href: "/products/guide", label: "Гайд по Claude на русском" },
  { href: "/system", label: "Клуб СИСТЕМА" },
  { href: "/blog/kak-nauchitsya-rabotat-s-claude", label: "Что выбрать: сравнение форматов" },
];

function resolveCta(ctaUrl: string | null) {
  const href = normalizeCtaHref(ctaUrl);

  if (href.startsWith("/products/consultation")) {
    return {
      href,
      external: false,
      eyebrow: "Консультация",
      title: "Разобрать задачу за час",
      text: `Час один на один: берём твою задачу и запускаем её в Claude на твоих файлах. ${getProduct("consultation")?.priceLabel ?? ""}.`,
      label: "Разобрать задачу",
    };
  }

  if (href.startsWith("/products/guide")) {
    return {
      href,
      external: false,
      eyebrow: "Гайд",
      title: "Claude как рабочий инструмент",
      text: `Системы, которые позволяют одному закрывать на Claude задачи, под которые обычно нанимают людей. ${getProduct("guide")?.priceLabel ?? ""}.`,
      label: "Забрать гайд",
    };
  }

  if (href.startsWith("/system")) {
    return {
      href,
      external: false,
      eyebrow: "Клуб",
      title: "СИСТЕМА",
      text: `Каждый месяц улучшаем один блок твоей работы с нейросетями. ${systemTile.priceLabel}.`,
      label: "Узнать про клуб",
    };
  }

  if (href.startsWith("/")) {
    return {
      href,
      external: false,
      eyebrow: "Продукт",
      title: "Посмотреть подробнее",
      text: "Разбор задачи, решение и результат — на отдельной странице.",
      label: "Открыть",
    };
  }

  return {
    href,
    external: true,
    eyebrow: "Telegram",
    title: "Напиши мне в Telegram",
    text: "Расскажи, что съедает твоё время. Отвечу, чем это можно закрыть.",
    label: "Написать в Telegram",
  };
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) notFound();

  const { prev, next } = await getPrevNext(post);

  const date = new Date(post.published_at).toLocaleDateString("ru-RU", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const minutes = readingTime(post.content_md);
  const blogUrl = SITE_URL;

  const cta = resolveCta(post.cta_url);
  const cover = isDeadImage(post.cover_image) ? null : post.cover_image;
  const rawHtml = stripDeadImages(post.content_html ?? "");
  // With a cover hero, drop the duplicate first inline image from the body.
  const contentHtml = demoteBodyH1(
    lazyLoadImages(
      cover ? stripCoverImage(rawHtml, cover) : rawHtml,
    ),
  );
  const faqItems = extractFaq(rawHtml);
  const howToSteps = extractHowToSteps(rawHtml);

  return (
    <div>
      <ReadingProgress target=".bl-article" />
      <article className="s-sec bl-article" style={{ paddingTop: "48px", paddingBottom: "var(--s-gap)" }}>
        <nav className="blog-col" style={{ maxWidth: "none", marginBottom: "32px" }}>
          <Link href="/blog" className="s-link s-small">
            &larr; Все заметки
          </Link>
        </nav>

        <header className="blog-col" style={{ marginBottom: "48px" }}>
          <h1 className="blog-title">{post.title}</h1>
          <div className="blog-meta">
            <Link href="/about" className="s-link">
              Влад Лямин
            </Link>
            <span aria-hidden>/</span>
            <time dateTime={post.published_at}>{date}</time>
            <span aria-hidden>/</span>
            <span>{minutes} мин чтения</span>
            {(post.tags ?? []).slice(0, 4).map((tag: string) => (
              <span key={tag}>
                <span aria-hidden>/ </span>
                {tag}
              </span>
            ))}
          </div>
          {cover && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={cover}
              alt={post.title}
              width={1200}
              height={630}
              loading="eager"
              fetchPriority="high"
              decoding="async"
              style={{ marginTop: "32px", width: "100%", height: "auto", borderRadius: "var(--s-r-md)", aspectRatio: "2 / 1", objectFit: "cover" }}
            />
          )}
        </header>

        <div className="blog-article-grid">
          <TableOfContents html={contentHtml} />

          <div className="blog-article-main min-w-0">
            <CopyableCode html={contentHtml} />
            {post.slug === AI_CONTENT_ARTICLE_SLUG && <AiContentArticleAnalytics />}

            {(prev || next) && (
              <nav className="blog-pn" aria-label="Другие статьи">
                {prev ? (
                  <a href={`/blog/${prev.slug}`}>
                    <span>&larr; Предыдущая</span>
                    <strong className="line-clamp-2">{prev.title}</strong>
                  </a>
                ) : (
                  <div className="max-sm:hidden" />
                )}
                {next ? (
                  <a href={`/blog/${next.slug}`} style={{ textAlign: "right" }}>
                    <span>Следующая &rarr;</span>
                    <strong className="line-clamp-2">{next.title}</strong>
                  </a>
                ) : (
                  <div className="max-sm:hidden" />
                )}
              </nav>
            )}

            {post.slug !== AI_CONTENT_ARTICLE_SLUG && <div className="s-card blog-cta">
              <p className="s-small">{cta.eyebrow}</p>
              <p className="s-h3" style={{ marginTop: "8px" }}>
                {cta.title}
              </p>
              <p className="s-body" style={{ margin: "12px 0 24px", maxWidth: "48ch" }}>
                {cta.text}
              </p>
              <a
                href={cta.href}
                {...(cta.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="s-btn s-btn--green"
              >
                {cta.label}
              </a>
            </div>}

            <nav className="blog-work" aria-label="Как работать со мной" style={{ marginTop: "24px" }}>
              <p className="s-small">Как работать со мной</p>
              <ul style={{ margin: "8px 0 0", padding: 0, listStyle: "none", display: "flex", flexWrap: "wrap", gap: "8px 20px" }}>
                {workWithMe.map((l) => (
                  <li key={l.href}>
                    <a href={l.href} className="s-body" style={{ textDecoration: "underline", textUnderlineOffset: "3px" }}>
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>
      </article>

      {/* JSON-LD: BlogPosting */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd({
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            headline: post.title,
            description: post.meta_desc,
            datePublished: post.published_at,
            dateModified: post.published_at,
            wordCount: post.content_md?.trim().split(/\s+/).length ?? 0,
            inLanguage: "ru",
            articleSection: (post.tags ?? [])[0] ?? "AI-автоматизация",
            keywords: (post.tags ?? []).join(", "),
            ...(cover && { image: cover }),
            author: {
              "@type": "Person",
              "@id": `${blogUrl}/#person`,
              name: "Влад Лямин",
              url: `${blogUrl}/about`,
              sameAs: SAME_AS,
            },
            publisher: {
              "@type": "Person",
              "@id": `${blogUrl}/#person`,
              name: "Влад Лямин",
              url: blogUrl,
            },
            mainEntityOfPage: {
              "@type": "WebPage",
              "@id": `${blogUrl}/blog/${post.slug}`,
            },
          }),
        }}
      />

      {/* JSON-LD: BreadcrumbList */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              {
                "@type": "ListItem",
                position: 1,
                name: "Блог",
                item: `${blogUrl}/blog`,
              },
              {
                "@type": "ListItem",
                position: 2,
                name: post.title,
                item: `${blogUrl}/blog/${post.slug}`,
              },
            ],
          }),
        }}
      />

      {/* JSON-LD: FAQPage — only injected when FAQ section exists in content */}
      {faqItems.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: jsonLd({
              "@context": "https://schema.org",
              "@type": "FAQPage",
              mainEntity: faqItems.map(({ question, answer }) => ({
                "@type": "Question",
                name: question,
                acceptedAnswer: {
                  "@type": "Answer",
                  text: answer,
                },
              })),
            }),
          }}
        />
      )}

      {/* JSON-LD: HowTo — only for step-by-step articles with 3+ numbered steps */}
      {howToSteps && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: jsonLd({
              "@context": "https://schema.org",
              "@type": "HowTo",
              name: post.title,
              description: post.meta_desc,
              inLanguage: "ru",
              author: {
                "@type": "Person",
                "@id": `${blogUrl}/#person`,
                name: "Влад Лямин",
              },
              step: howToSteps.map((s, i) => ({
                "@type": "HowToStep",
                position: i + 1,
                name: s.name,
                text: s.text,
              })),
            }),
          }}
        />
      )}
    </div>
  );
}
