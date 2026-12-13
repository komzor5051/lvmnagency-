import { JournalIndex } from "./JournalIndex";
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
  const posts = (await getPublishedPosts()).map(({title, slug, meta_desc, published_at, tags, cover_image, content_md}) => ({
    slug, title,
    description: meta_desc ?? "",
    tags: tags ?? [],
    published: published_at,
    date: new Date(published_at).toLocaleDateString("ru-RU", {
      year: "numeric", month: "long", day: "numeric", timeZone: "Europe/Moscow",
    }),
    minutes: Math.max(1, Math.round((content_md ?? "").trim().split(/\s+/).length / 200)),
    cover: cover_image?.startsWith("/blog/") ? cover_image : null,
  }));
  return (
    <main className="ed-wrap journal">
      <div className="journal-head">
        <div>
          <p className="journal-label">Блог Влада Лямина</p>
          <h1>Заметки <em>о работе с ИИ</em></h1>
        </div>
        <p>Как поручить Claude и Codex часть работы. Разбираю на примерах из продаж, контента и разработки.</p>
      </div>
      <JournalIndex posts={posts} />
    </main>
  );
}
