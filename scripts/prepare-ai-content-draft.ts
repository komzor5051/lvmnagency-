/** Local preparation only. No database, network, dotenv, snapshot or publish mode. */
import fs from "node:fs/promises";
import path from "node:path";
import { renderMarkdown } from "../lib/utils";
import { AI_CONTENT_ANCHORS, AI_CONTENT_ARTICLE_SLUG } from "../lib/ai-content-campaign";

async function main() {
  const sourcePath = process.argv[2] ?? "/Users/lvmn/Downloads/kontent-ai-launch/marketing/content-ai-launch-2026-11-27.md";
  const source = await fs.readFile(sourcePath, "utf8");
  const section = source.split("### Текст статьи\n")[1]?.split("\n## 2. Ссылки, кнопки и аналитика")[0]?.trim();
  if (!section) throw new Error("Article boundaries not found in the source");
  const title = section.match(/^# (.+)/)?.[1];
  if (!title) throw new Error("Article title is missing");
  let md = section.replace(/^# .+\n/, "").trim();
  const omitted: string[] = [];
  let insideCode = false;
  md = md.split("\n").filter((line) => {
    if (line.startsWith("```")) insideCode = !insideCode;
    if (!insideCode && /^\s*(?:> )?\[/.test(line)) { omitted.push(line); return false; }
    return true;
  }).join("\n");

  // Keep instructional fill-in fields inside prompts; omit author/editor fields.
  md = md
    .replace("**Пришёл из рилса? Нажми на свой:**", "**Выбери нужный раздел:**")
    .replace(/ \[входит ли «Контент с ИИ за вечер» — подтвердить\]/g, "")
    .replace(/ \[подтвердить, как человек подключается[^\]]+\]/g, "")
    .replace(/\n\*\*Что говорят участники:\*\*\n/g, "\n")
    .replace(/\nА в полной версии, «Контент с ИИ за вечер»,[^\n]+\n/, "\n")
    .replace("Шаблон и полная версия дают систему.", "Шаблон задаёт структуру работы.")
    .replace("**Что внутри** (по текущей странице клуба):", "**Что внутри:**")
    .replace("Сохраняй ответы в один документ «Темы» — через неделю там будет больше тем, чем ты успеешь снять.", "Сохраняй ответы в один документ «Темы».")
    .replace("Бан не забирает твои данные и настройки. Файл стиля, бриф и запросы лежат у тебя в копии, их можно открыть в другой нейросети: всё в этой статье работает и в Claude, и в ChatGPT.", "Сохраняй файл стиля, бриф и запросы у себя. Копия останется у тебя при потере доступа к сервису. Её можно перенести в Claude или ChatGPT.")
    .replace("**Что значит «клуб навсегда»? А если он закроется?**", "**Что значит «клуб навсегда»?**")
    .replace("Бесплатно, в Telegram. Там же — полная версия, если захочешь дальше.", "Бесплатно, в Telegram.")
    .replace(/Начать можно и на бесплатной версии Claude или ChatGPT\. \[Подтвердить:[^\]]+\] /, "Проверь доступность проектов, инструкций и голосового ввода в своём тарифе Claude или ChatGPT. ")
    .replace(/ \[ФОРМУЛИРОВКА ВЛАДА:[^\]]+\]/, "")
    .replace("**Коротко.** ИИ пишет шаблонно, потому что ничего о тебе не знает.", "В статье 7 запросов для Claude и ChatGPT. ИИ пишет шаблонно, когда ему не хватает контекста.")
    .replace(/^#### /gm, "## ");

  let buttons = 0;
  md = md.replace(/> \*\*Кнопка [123]\*\* · `(ct_(top|mid|club))`\n> \*\*(.+)\*\*\n> (.+)/g, (_match, start: string, position: string, label: string, description: string) => {
    buttons++;
    return `<div data-ai-content-cta="${position}">\n<p>${description}</p>\n<a href="https://t.me/Systemaiclubbot?start=${start}" target="_blank" rel="noopener noreferrer">${label}</a>\n</div>`;
  });
  if (buttons !== 3) throw new Error(`Expected exactly 3 CTA blocks, got ${buttons}`);
  md = md.replace(/\n{3,}/g, "\n\n").replace(/\n---\s*$/, "").trim();
  let html = renderMarkdown(md);
  // Move the source's explicit anchor to its H2 so TOC and scroll-margin agree.
  html = html.replace(/(?:<p>)?<a id="([a-z]+)"><\/a>(?:<\/p>)?\s*<h2 id="[^"]+">/g, '<h2 id="$1">');
  for (const anchor of Object.values(AI_CONTENT_ANCHORS)) {
    if (!html.includes(`<h2 id="${anchor}">`)) throw new Error(`Missing source anchor ${anchor}`);
  }

  const directory = path.join(process.cwd(), "docs/ai-content-2026-11-27");
  await fs.mkdir(directory, { recursive: true });
  const draft = {
    id: "local-ai-content-draft",
    slug: AI_CONTENT_ARTICLE_SLUG,
    title,
    meta_desc: "7 запросов для Claude и ChatGPT: описание стиля, темы из переписки и голосовых, пост, бриф, интервью и нарезка ролика. Бесплатный шаблон контент-системы.",
    content_md: md,
    content_html: html,
    cover_image: null,
    tags: ["Claude", "ChatGPT", "контент"],
    cta_url: "https://t.me/Systemaiclubbot?start=ct_club",
    status: "draft",
    published_at: "2026-11-27T00:00:00.000Z",
  };
  await fs.writeFile(path.join(directory, "article.md"), `# ${title}\n\n${md}\n`);
  await fs.writeFile(path.join(directory, "article.json"), JSON.stringify(draft, null, 2) + "\n");
  await fs.writeFile(path.join(directory, "source-omissions.json"), JSON.stringify({ source: sourcePath, omitted }, null, 2) + "\n");
  console.log(JSON.stringify({ status: "local_draft", directory, anchors: Object.values(AI_CONTENT_ANCHORS), buttons, published: false }, null, 2));
}

main().catch((error) => { console.error(error.message); process.exitCode = 1; });
