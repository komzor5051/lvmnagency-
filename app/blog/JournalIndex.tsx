"use client";

import { useState } from "react";
import { ArrowUpRight, Search, X } from "lucide-react";

type Entry = {
  slug: string;
  title: string;
  description: string;
  tags: string[];
  published: string;
  date: string;
  minutes: number;
  cover: string | null;
};

const topics = [
  ["Все статьи", /./],
  ["Claude", /claude|клод/i],
  ["Codex", /codex/i],
  ["ChatGPT", /chatgpt|gpt-/i],
  ["Контент", /контент|рилс|reels|монтаж|посты|сценари/i],
  ["Продажи", /продаж|заявк|воронк|сделк|crm/i],
] as const;

export function JournalIndex({ posts }: { posts: Entry[] }) {
  const [filter, setFilter] = useState(0);
  const [query, setQuery] = useState("");
  const words = query.trim().toLowerCase().split(/\s+/);
  const matches = posts.filter((post) => {
    const text = [post.title, post.description, ...post.tags].join(" ").toLowerCase();
    return topics[filter][1].test(text) && words.every((word) => text.includes(word));
  });

  return (
    <>
      <div className="journal-controls">
        <label className="journal-search">
          <Search size={19} aria-hidden />
          <input type="search" aria-label="Поиск по статьям" placeholder="Найти статью" value={query}
            onChange={(e) => setQuery(e.target.value)} />
        </label>
        <div className="journal-filters" role="group" aria-label="По теме">
          {topics.map(([name], index) => (
            <button key={name} aria-pressed={filter === index} onClick={() => setFilter(index)}>
              {name}
            </button>
          ))}
        </div>
      </div>
      <p className="sr-only" role="status">Найдено статей — {matches.length}</p>
      {matches.length === 0 && (
        <div className="journal-empty">
          <p>{posts.length ? "По этому запросу статей нет." : "Статьи скоро появятся."}</p>
          {posts.length > 0 && (
            <button onClick={() => { setQuery(""); setFilter(0); }}>Сбросить фильтры <X size={18} /></button>
          )}
        </div>
      )}
      <ul className="journal-list">
        {matches.map((post, index) => {
          const featured = !index && !query && !filter;
          return (
            <li key={post.slug}>
              <a href={`/blog/${post.slug}`} className={featured ? "journal-row journal-feature" : "journal-row"}>
                {featured && (
                  <div className="journal-art" aria-hidden>
                    {post.cover ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={post.cover} width={1200} height={630} alt="" fetchPriority="high" />
                    ) : (
                      <svg viewBox="0 0 240 180" fill="none" stroke="currentColor" strokeWidth=".6">
                        {Array.from({length: 32}, (_, i) => (
                          <ellipse key={i} cx={120} cy={90} rx={76} ry={28} transform={`rotate(${i * 5.625} 120 90)`} />
                        ))}
                      </svg>
                    )}
                  </div>
                )}
                <div className="journal-date">
                  <time dateTime={post.published}>{post.date}</time>
                  <span>{post.minutes} мин чтения</span>
                </div>
                <div className="journal-summary">
                  <h2>{post.title}</h2>
                  {post.description && <p>{post.description}</p>}
                </div>
                {featured ? <span className="journal-read">Читать статью <ArrowUpRight size={20} /></span> : <ArrowUpRight aria-hidden />}
              </a>
            </li>
          );
        })}
      </ul>
    </>
  );
}
