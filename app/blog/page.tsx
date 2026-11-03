import { getPublishedPosts } from "@/lib/posts";
import { SITE_URL } from "@/lib/site";
import type { Metadata } from "next";

export const revalidate = 60;

const blogUrl = SITE_URL;

export const metadata: Metadata = {
  title: { absolute: "AI для фаундеров — блог Влада Лямина" },
  description:
    "Практичные статьи о том, как фаундеры и предприниматели используют AI: кейсы, инструменты, реальные цифры. Без теории — только то, что работает.",
  alternates: {
    canonical: `${blogUrl}/blog`,
  },
  openGraph: {
    title: "AI для фаундеров — блог Влада Лямина",
    description:
      "Как фаундеры используют AI: кейсы, инструменты, реальные цифры. Без теории — только то, что работает.",
    type: "website",
    url: `${blogUrl}/blog`,
    locale: "ru_RU",
  },
};

export default async function BlogPage() {
  const posts = (await getPublishedPosts()).slice(0, 50);

  return (
    <main>
      <section className="s-sec">
        <h1 className="s-h1" style={{ fontSize: "var(--s-step-h2)", maxWidth: "14ch" }}>
          Заметки о <span className="s-kw">работе</span> с ИИ
        </h1>
        <p className="s-sub">
          Разборы и инструкции: как отдать нейросетям контент, заявки и рутину и не потерять качество.
        </p>
      </section>

      <section className="s-sec">
        {posts.length > 0 ? (
          <ul className="blog-list">
            {posts.map((post) => (
              <li key={post.slug}>
                <a href={`/blog/${post.slug}`} className="blog-row">
                  <h2 className="blog-row-title">{post.title}</h2>
                  <time className="blog-row-date" dateTime={post.published_at}>
                    {formatDate(post.published_at)}
                  </time>
                  {post.meta_desc && <p className="blog-row-desc">{post.meta_desc}</p>}
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <p className="s-body">Статьи скоро появятся.</p>
        )}
      </section>
    </main>
  );
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("ru-RU", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}
