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

async function sitemapUrls() {
  const xml = await (await fetch(`${SITE}/sitemap.xml`, { signal: AbortSignal.timeout(90_000) })).text();
  const cutoff = Date.now() - sinceDays * 86_400_000;
  const out = [];
  for (const block of xml.split("<url>").slice(1)) {
    const loc = block.match(/<loc>([^<]+)<\/loc>/)?.[1];
    const lastmod = block.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1];
    if (!loc) continue;
    if (all || (lastmod && Date.parse(lastmod) >= cutoff)) out.push(loc);
  }
  return [...new Set(out)];
}

async function main() {
  const urls = await sitemapUrls();
  console.log(`Адресов к отправке: ${urls.length}${all ? " (весь sitemap)" : ` (lastmod за ${sinceDays} сут.)`}`);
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

main();
