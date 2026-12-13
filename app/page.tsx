import Link from "next/link";
import type { Metadata } from "next";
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

export default async function HomePage() {
  const posts = await getPublishedPosts();
  const offers = getHomeOffers();
  return (
    <main className="ed-wrap ed-home">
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
