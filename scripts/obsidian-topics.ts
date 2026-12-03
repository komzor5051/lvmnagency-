import { config } from "dotenv";
config({ path: ".env.local" });

// Turns notes from Влад's Obsidian vault into blog topics, with the note text
// attached as the article's primary material (lvmn_blog_topics.research_md).
// Runs on his Mac (the vault lives there), daily via launchd before
// mac-images.ts. Obsidian topics get a higher score than Exa-mined ones, so
// run-pipeline.ts picks them first; Exa mining only kicks in when they run out.
//
// Sources, in priority order:
//   1. 05 Знания/Ресёрчи            — deep research reports (one report, one article)
//   2. 08 Контент-лаб/Материалы     — reel cards; the linked draft is the material,
//                                     cards with more views go first
//   3. 05 Знания/AI & Tech/X-радар/Пункты — curated X digest items, by bookmarks
// Client folders (03 Бизнес) and personal notes are never read.
//
// Each candidate is triaged by Gemini: does it make a practical article about
// working with Claude/AI for founders? Notes are processed once; state lives in
// ~/Library/Application Support/lvmn-blog/obsidian-topics.json.
//
//   npx tsx scripts/obsidian-topics.ts [--dry-run] [--batch 8] [--max-pending 6]

import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const VAULT = process.env.OBSIDIAN_VAULT || path.join(os.homedir(), "Obsidian", "Бизнес");
const STATE_FILE = path.join(os.homedir(), "Library", "Application Support", "lvmn-blog", "obsidian-topics.json");
const MAX_MATERIAL = 30_000;
const SKIP_IN_NAME = /нячанг|хайнань|отпуск|личн|зарплат|клиент/i;

type Candidate = { rel: string; kind: "research" | "reel" | "radar"; rank: number; material: string };
type State = { processed: Record<string, { at: string; verdict: string; title?: string }> };

function arg(name: string, fallback: number): number {
  const i = process.argv.indexOf(name);
  return i > 0 ? Number(process.argv[i + 1]) : fallback;
}

function frontmatter(text: string): Record<string, string> {
  const m = text.match(/^---\n([\s\S]*?)\n---/);
  const out: Record<string, string> = {};
  if (!m) return out;
  for (const line of m[1].split("\n")) {
    const kv = line.match(/^([a-z_]+):\s*(.*)$/i);
    if (kv) out[kv[1]] = kv[2].trim().replace(/^"|"$/g, "");
  }
  return out;
}

const body = (text: string) => text.replace(/^---\n[\s\S]*?\n---\n?/, "").trim();
const num = (v?: string) => Number(String(v ?? "").replace(/[^\d.]/g, "")) || 0;
const mdFiles = (dir: string) =>
  fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith(".md") && !f.startsWith("00 ")) : [];

// [[04 Контент/Черновики/X/Повтор 2026-12-01]] → that note, or every note of that folder.
function resolveLink(link: string): string {
  const target = link.replace(/^\[\[|\]\]$/g, "").split("|")[0].trim();
  const file = path.join(VAULT, `${target}.md`);
  if (fs.existsSync(file)) {
    const own = body(fs.readFileSync(file, "utf8"));
    const dir = path.dirname(file);
    // Reel drafts live in a folder: the script plus its research notes.
    // Only a draft's own folder: a shared one like 04 Контент/Черновики holds hundreds.
    const own_folder = mdFiles(dir).length <= 8;
    const siblings = (own_folder ? mdFiles(dir) : [])
      .filter((f) => path.join(dir, f) !== file)
      .map((f) => `\n\n## ${f}\n\n${body(fs.readFileSync(path.join(dir, f), "utf8"))}`);
    return own + siblings.join("");
  }
  const dir = path.join(VAULT, target);
  if (fs.existsSync(dir) && fs.statSync(dir).isDirectory() && mdFiles(dir).length <= 8) {
    return mdFiles(dir)
      .map((f) => `## ${f}\n\n${body(fs.readFileSync(path.join(dir, f), "utf8"))}`)
      .join("\n\n");
  }
  return "";
}

function collect(): Candidate[] {
  const out: Candidate[] = [];
  const research = path.join(VAULT, "05 Знания", "Ресёрчи");
  for (const f of mdFiles(research)) {
    const text = fs.readFileSync(path.join(research, f), "utf8");
    out.push({ rel: path.join("05 Знания", "Ресёрчи", f), kind: "research", rank: 1000 + text.length / 1000, material: body(text) });
  }
  const reels = path.join(VAULT, "08 Контент-лаб", "Материалы");
  for (const f of mdFiles(reels)) {
    const text = fs.readFileSync(path.join(reels, f), "utf8");
    const fm = frontmatter(text);
    const linked = fm.source?.startsWith("[[") ? resolveLink(fm.source) : "";
    const material = [body(text), linked].filter(Boolean).join("\n\n---\n\n");
    if (material.length < 1500) continue; // a bare card with no draft behind it
    out.push({ rel: path.join("08 Контент-лаб", "Материалы", f), kind: "reel", rank: 100 + num(fm.views) / 1000 + num(fm.saves) / 10, material });
  }
  const radar = path.join(VAULT, "05 Знания", "AI & Tech", "X-радар", "Пункты");
  for (const f of mdFiles(radar)) {
    const text = fs.readFileSync(path.join(radar, f), "utf8");
    const fm = frontmatter(text);
    out.push({ rel: path.join("05 Знания", "AI & Tech", "X-радар", "Пункты", f), kind: "radar", rank: Math.min(99, num(fm.bookmarks) / 100), material: body(text) });
  }
  return out.filter((c) => !SKIP_IN_NAME.test(c.rel)).sort((a, b) => b.rank - a.rank);
}

type Triage = { fit: boolean; reason: string; title?: string; angle?: string; keywords?: string[] };

async function triage(c: Candidate, publishedTitles: string[]): Promise<Triage> {
  const { chatCompletion } = await import("../lib/openrouter");
  const raw = await chatCompletion(
    `Ты редактор блога Влада Лямина vladlyamin.ru. Блог — практические статьи о работе с Claude, Claude Code и ИИ-инструментами для фаундеров, предпринимателей и разработчиков.

Ниже заметка из личной базы знаний Влада (${c.kind === "research" ? "его ресерч-отчёт" : c.kind === "reel" ? "материал его рилса" : "пункт из его подборки новостей X"}). Реши, можно ли на ней построить полезную статью для блога.

НЕ подходит, если: личное (путешествия, быт, деньги Влада), внутренние дела бизнеса, конкретные клиенты и их данные, тема не про работу с ИИ, материала слишком мало для статьи на 1500 слов даже с добором из интернета, или тема повторяет уже опубликованную статью.

Уже опубликованные статьи (последние):
${publishedTitles.slice(0, 120).join("\n")}

Если подходит — придумай заголовок (до 55 символов, разговорный, как пост в Telegram, без клише), угол раскрытия и 3-5 ключевых слов из самой заметки. Имена клиентов в заголовок и угол не переносить.

Ответь строго JSON: {"fit": true|false, "reason": "коротко почему", "title": "...", "angle": "...", "keywords": ["..."]}

ЗАМЕТКА (${c.rel}):
${c.material.slice(0, 12_000)}`,
    { temperature: 0.3, maxTokens: 1024, responseFormat: { type: "json_object" } },
  );
  return JSON.parse(raw.replace(/^```json\s*|```$/g, "")) as Triage;
}

async function run() {
  const dryRun = process.argv.includes("--dry-run");
  const batch = arg("--batch", 8);
  const maxPending = arg("--max-pending", 6);
  const { supabase } = await import("../lib/supabase");
  const { findDuplicate } = await import("../lib/pipeline/dedupe");

  const state: State = fs.existsSync(STATE_FILE)
    ? JSON.parse(fs.readFileSync(STATE_FILE, "utf8"))
    : { processed: {} };

  const { count } = await supabase
    .from("lvmn_blog_topics")
    .select("*", { count: "exact", head: true })
    .eq("status", "pending")
    .eq("source", "obsidian");
  const room = Math.max(0, maxPending - (count ?? 0));
  console.log(`Obsidian topics pending: ${count ?? 0}, room for ${room}`);
  if (room === 0 && !dryRun) return;

  const [{ data: posts }, { data: topics }] = await Promise.all([
    supabase.from("lvmn_blog_posts").select("title").order("published_at", { ascending: false }),
    supabase.from("lvmn_blog_topics").select("title"),
  ]);
  const known = [...(posts ?? []), ...(topics ?? [])].map((p) => p.title).filter(Boolean);

  const candidates = collect().filter((c) => !state.processed[c.rel]);
  console.log(`Candidates not yet processed: ${candidates.length}`);
  if (dryRun) {
    for (const c of candidates.slice(0, batch)) console.log(`  [${c.kind}] ${c.rel} (${c.material.length} chars)`);
    return;
  }

  let added = 0;
  for (const c of candidates.slice(0, batch)) {
    if (added >= room) break;
    let t: Triage;
    try {
      t = await triage(c, known);
    } catch (e) {
      console.warn(`  skip (triage failed) ${c.rel}: ${e instanceof Error ? e.message : e}`);
      continue; // not marked processed: retried next run
    }
    const clash = t.fit && t.title ? findDuplicate(t.title, known) : null;
    const verdict = !t.fit ? `no: ${t.reason}` : clash ? `duplicate of "${clash.title}"` : "topic";
    state.processed[c.rel] = { at: new Date().toISOString(), verdict, title: t.title };
    console.log(`  ${verdict === "topic" ? "+" : "-"} ${c.rel}: ${t.title ?? ""} (${verdict})`);
    if (verdict !== "topic") continue;

    const { error } = await supabase.from("lvmn_blog_topics").insert({
      title: t.title,
      angle: t.angle ?? "",
      keywords: t.keywords ?? [],
      source: "obsidian",
      source_ref: c.rel,
      score: c.kind === "research" ? 30 : c.kind === "reel" ? 25 : 20,
      status: "pending",
      research_md: c.material.slice(0, MAX_MATERIAL),
    });
    if (error) throw new Error(`Insert failed: ${error.message}`);
    known.push(t.title!);
    added++;
  }

  fs.mkdirSync(path.dirname(STATE_FILE), { recursive: true });
  fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 1));
  console.log(`Added ${added} Obsidian topic(s)`);
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
