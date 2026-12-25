import Link from "next/link";
import type { Metadata } from "next";
import { TrackedLink } from "@/components/bento/TrackedLink";
import { offerAt } from "@/lib/neiroseti";
import { getPublishedPosts } from "@/lib/posts";
import { TELEGRAM_URL } from "@/lib/products";
import { Arrow } from "@/components/editorial-home/Arrow";
import { Formats, Hero } from "@/components/editorial-home/Interactive";
import { getHomeOffers } from "@/components/editorial-home/offers";
import "@/components/editorial-home/home.css";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: { url: "/" },
};

// Блок новогоднего потока зависит от даты: пересобираем страницу раз в минуту.
export const revalidate = 60;

export default async function HomePage() {
  const { presale, ended } = offerAt(new Date());
  const posts = await getPublishedPosts();
  const offers = getHomeOffers();
  return (
    <main className="ed-wrap ed-home">
      {!ended && (
        <TrackedLink href="/neiroseti" className="ny-offer" event="home_offer_click" eventProps={{ product: "neiroseti" }}>
          <small>{presale ? "Открыта предзапись" : "Открыта запись"} на новогодний поток</small>
          <strong>Стань лучше, чем 95% пользователей нейросетей, за эти новогодние праздники</strong>
          <span className="ny-terms">
            Освой нейросети на живых встречах с 3 по 9 января.{" "}
            {presale ? "До 31 декабря — 5\u00a0000\u00a0₽, с 1 января — 12\u00a0000\u00a0₽." : "Цена 12\u00a0000\u00a0₽."}
          </span>
          <span className="pill">Записаться <Arrow /></span>
        </TrackedLink>
      )}
      <Hero offers={offers} />
      <Formats offers={offers} />
      <section id="all" aria-labelledby="all-title">
        <h2 id="all-title">Все продукты</h2>
        {offers.map((offer) => (
          <Link key={offer.id} className="item" href={offer.href}>
            <small>{offer.meta}</small>
            <strong>{offer.title}</strong>
            <span>{offer.price}</span>
            <Arrow />
          </Link>
        ))}
      </section>

      <section className="home-about" aria-labelledby="about-title">
        <h2 id="about-title">Что я делаю <em>с нейросетями</em></h2>
        <div>
          <p>С 2022 года работаю с нейросетями каждый день. Собрал больше 40 систем для бизнеса. Среди них боты для заявок, отчёты и воронки продаж.</p>
          <Link href="/about" className="link">Подробнее обо мне <Arrow /></Link>
        </div>
      </section>

      <section id="notes" aria-labelledby="notes-title">
        <div className="row">
          <h2 id="notes-title">Заметки о работе с ИИ</h2>
          <Link href="/blog" className="link">Весь блог · {posts.length} <Arrow /></Link>
        </div>
        {posts.slice(0, 5).map((post) => (
          <Link key={post.slug} href={`/blog/${post.slug}`} className="home-note">
            <time dateTime={post.published_at}>
              {new Date(post.published_at).toLocaleDateString("ru-RU", { day: "numeric", month: "long" })}
            </time>
            <span>{post.title}</span>
            <Arrow />
          </Link>
        ))}
      </section>

      <section className="home-about" aria-labelledby="cta-title">
        <h2 id="cta-title">С чего начать?</h2>
        <div>
          <p>Напиши мне в двух строках, что хочешь сделать. Подскажу, какой формат подойдёт.</p>
          <a className="pill" href={TELEGRAM_URL} target="_blank" rel="noreferrer">
            Написать в Telegram <Arrow />
          </a>
        </div>
      </section>
    </main>
  );
}
