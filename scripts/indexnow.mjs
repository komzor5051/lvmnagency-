#!/usr/bin/env node
/**
 * IndexNow: сообщает Bing и Яндексу об адресах из sitemap, чтобы они
 * переобходили страницы сразу, а не когда дойдут сами. Bing кормит поиск
 * ChatGPT и Copilot, Яндекс — ответы «Алисы», так что это прямой вход в ИИ-выдачу.
 *
 *   node scripts/indexnow.mjs              адреса с lastmod за последние 2 суток
 *   node scripts/indexnow.mjs --since 30   за 30 суток
 *   node scripts/indexnow.mjs --all        весь sitemap
 *   node scripts/indexnow.mjs --dry        только показать список
 *   node scripts/indexnow.mjs --changed    плюс страницы, у которых изменился текст
 *
 * --changed нужен, потому что lastmod есть не у всех страниц, а у статей он не
 * меняется при правке снимка. Скрипт качает каждую страницу из sitemap, берёт
 * видимый текст без скриптов и стилей, сравнивает хеш с прошлым запуском.
 * Хеши лежат в INDEXNOW_STATE (по умолчанию /var/lib/lvmn/indexnow-state.json).
 * Первый запуск только запоминает хеши и ничего не отправляет по ним.
 *
 * Ключ — файл public/<KEY>.txt, его содержимое равно имени. Поменять ключ:
 * положить новый файл и обновить KEY здесь.
 */

const SITE = "https://vladlyamin.ru";
const KEY = "aa354c5d3859607fc10cf8055dc08c14";
const ENDPOINTS = ["https://api.indexnow.org/indexnow", "https://yandex.com/indexnow"];

const argv = process.argv.slice(2);
const all = argv.includes("--all");
const dry = argv.includes("--dry");
const sinceIdx = argv.indexOf("--since");
const sinceDays = sinceIdx >= 0 ? Number(argv[sinceIdx + 1]) : 2;
const changed = argv.includes("--changed");
const STATE = process.env.INDEXNOW_STATE ?? "/var/lib/lvmn/indexnow-state.json";

async function sitemapUrls() {
  const xml = await (await fetch(`${SITE}/sitemap.xml`, { signal: AbortSignal.timeout(90_000) })).text();
  const cutoff = Date.now() - sinceDays * 86_400_000;
  const out = [];
  const every = [];
  for (const block of xml.split("<url>").slice(1)) {
    const loc = block.match(/<loc>([^<]+)<\/loc>/)?.[1];
    const lastmod = block.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1];
    if (!loc) continue;
    every.push(loc);
    if (all || (lastmod && Date.parse(lastmod) >= cutoff)) out.push(loc);
  }
  return { fresh: [...new Set(out)], every: [...new Set(every)] };
}

/** Видимый текст страницы: без script/style/noscript, тегов и лишних пробелов. */
export function pageText(html) {
  return html
    .replace(/<(script|style|noscript|template)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z#0-9]+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

async function changedUrls(urls) {
  const { createHash } = await import("node:crypto");
  const fs = await import("node:fs");
  const path = await import("node:path");
  let prev = null;
  try {
    prev = JSON.parse(fs.readFileSync(STATE, "utf8"));
  } catch {}
  const next = {};
  const diff = [];
  const queue = [...urls];
  async function worker() {
    for (let u = queue.shift(); u; u = queue.shift()) {
      try {
        const r = await fetch(u, { signal: AbortSignal.timeout(90_000) });
        if (!r.ok) continue;
        const h = createHash("sha1").update(pageText(await r.text())).digest("hex");
        next[u] = h;
        if (prev && prev[u] !== h) diff.push(u);
      } catch (err) {
        if (prev?.[u]) next[u] = prev[u];
        console.log(`  не скачал ${u}: ${err.message}`);
      }
    }
  }
  // 1 ГБ RAM на сервере: не больше трёх страниц одновременно.
  await Promise.all([worker(), worker(), worker()]);
  if (!dry) {
    fs.mkdirSync(path.dirname(STATE), { recursive: true });
    fs.writeFileSync(STATE, JSON.stringify(next, null, 1));
  }
  if (!prev) console.log(`Хешей не было, запомнил ${Object.keys(next).length} страниц.`);
  return diff;
}

async function main() {
  const { fresh, every } = await sitemapUrls();
  let urls = fresh;
  if (changed) {
    const diff = await changedUrls(every);
    console.log(`Изменился текст: ${diff.length}`);
    urls = [...new Set([...fresh, ...diff])];
  }
  console.log(`Адресов к отправке: ${urls.length}${all ? " (весь sitemap)" : ` (lastmod за ${sinceDays} сут.${changed ? " + изменённые" : ""})`}`);
  if (!urls.length || dry) {
    urls.forEach((u) => console.log("  " + u));
    return;
  }
  // Протокол принимает до 10 000 адресов за запрос, у сайта их меньше.
  const body = JSON.stringify({ host: new URL(SITE).host, key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList: urls });
  let failed = false;
  for (const endpoint of ENDPOINTS) {
    try {
      const r = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json; charset=utf-8" },
        body,
        signal: AbortSignal.timeout(30_000),
      });
      // 200 и 202 — приняли; 422 — адреса не от этого хоста или ключ не найден.
      const text = (await r.text()).slice(0, 200);
      console.log(`${endpoint}: ${r.status} ${text}`);
      if (r.status >= 400) failed = true;
    } catch (err) {
      console.log(`${endpoint}: ошибка ${err.message}`);
      failed = true;
    }
  }
  process.exitCode = failed ? 1 : 0;
}

if (import.meta.url === `file://${process.argv[1]}`) main();
