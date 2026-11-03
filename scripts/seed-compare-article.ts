import { config } from "dotenv";
config({ path: ".env.local" });

import fs from "node:fs/promises";
import { createClient } from "@supabase/supabase-js";
import { renderMarkdown, slugify } from "../lib/utils";

// One-off publisher for the hand-written comparison article «как научиться
// работать с Claude». Written for AI answers to recommendation queries
// («где научиться», «курс или консультация»): every format with price and
// fit, linking the product pages. Same flow as seed-geo-article.ts.
//
// Default run is a dry run: renders HTML to --out and touches nothing.
// Pass --publish to write the post to lvmn_blog_posts.
const SOURCE =
  "/Users/lvmn/Obsidian/Бизнес/04 Контент/Черновики/Статья — как научиться работать с Claude/Статья.md";

const SLUG = "kak-nauchitsya-rabotat-s-claude";
const META_DESC =
  "Четыре пути научиться работать с Claude: самому бесплатно, по гайду за 590 ₽, в клубе за 3500 ₽ в месяц или на консультации за 3850 ₽. Что выбрать эксперту с личной практикой.";
const TAGS = ["Claude", "обучение", "сравнение", "консультация"];
const CTA_URL = "/products/consultation";

// Obsidian keeps YAML frontmatter in the draft; the site stores only the body.
// The leading H1 goes into the title column, not into content_md.
function extractBody(raw: string): { title: string; md: string } {
  let text = raw;
  if (text.startsWith("---")) {
    const end = text.indexOf("\n---", 3);
    if (end !== -1) text = text.slice(end + 4);
  }
  text = text.trim();

  const h1 = text.match(/^#\s+(.+)/);
  if (!h1) throw new Error("В черновике нет заголовка первого уровня");

  return {
    title: h1[1].trim(),
    md: text.replace(/^#\s+.+\n/, "").trim(),
  };
}

async function main() {
  const publish = process.argv.includes("--publish");
  const outIdx = process.argv.indexOf("--out");
  const out = outIdx !== -1 ? process.argv[outIdx + 1] : null;

  const raw = await fs.readFile(SOURCE, "utf8");
  const { title, md } = extractBody(raw);
  const html = renderMarkdown(md);

  console.log(`Заголовок: ${title}`);
  console.log(`Символов в теле: ${md.length}, в HTML: ${html.length}`);
  console.log(`Slug свободен от дублей: ${slugify(SLUG) === SLUG}`);

  // The blog's Supabase project stopped resolving (2026-11-03), and the VPS
  // reads only data/posts-snapshot.json anyway. --snapshot writes the post
  // straight into the snapshot, newest first, as getPublishedPosts expects.
  if (process.argv.includes("--snapshot")) {
    const snapPath = "data/posts-snapshot.json";
    const posts = JSON.parse(await fs.readFile(snapPath, "utf8")) as Array<
      Record<string, unknown>
    >;
    const prev = posts.find((p) => p.slug === SLUG);
    const now = new Date().toISOString();
    const post = {
      id: prev?.id ?? crypto.randomUUID(),
      topic_id: null,
      slug: SLUG,
      title,
      meta_desc: META_DESC,
      content_md: md,
      content_html: html,
      cover_image: null,
      tags: TAGS,
      cta_url: CTA_URL,
      cta_product: null,
      status: "published",
      published_at: prev?.published_at ?? now,
      created_at: prev?.created_at ?? now,
      telegram_sent: false,
      views: prev?.views ?? 0,
    };
    const rest = posts.filter((p) => p.slug !== SLUG);
    const next = [...rest, post].sort((a, b) =>
      String(b.published_at).localeCompare(String(a.published_at))
    );
    await fs.writeFile(snapPath, JSON.stringify(next, null, 1), "utf8");
    console.log(`${prev ? "Обновлена" : "Добавлена"} в снимок: /blog/${SLUG}, статей ${next.length}`);
    return;
  }

  if (!publish) {
    if (out) {
      await fs.writeFile(out, `<h1>${title}</h1>\n${html}`, "utf8");
      console.log(`HTML для просмотра: ${out}`);
    }
    console.log("Пробный прогон, в базу ничего не записано. Для публикации: --publish");
    return;
  }

  const supabase = createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_KEY!
  );

  const { data: existing } = await supabase
    .from("lvmn_blog_posts")
    .select("id")
    .eq("slug", SLUG)
    .maybeSingle();

  const payload = {
    slug: SLUG,
    title,
    meta_desc: META_DESC,
    content_md: md,
    content_html: html,
    cover_image: null,
    tags: TAGS,
    cta_url: CTA_URL,
    status: "published",
  };

  if (existing) {
    const { error } = await supabase
      .from("lvmn_blog_posts")
      .update(payload)
      .eq("id", existing.id);
    if (error) throw new Error(error.message);
    console.log(`Обновлена: /blog/${SLUG}`);
  } else {
    const { error } = await supabase
      .from("lvmn_blog_posts")
      .insert({ ...payload, published_at: new Date().toISOString() });
    if (error) throw new Error(error.message);
    console.log(`Опубликована: /blog/${SLUG}`);
  }
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
