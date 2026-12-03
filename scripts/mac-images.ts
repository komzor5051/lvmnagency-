import { config } from "dotenv";
config({ path: ".env.local" });

// Draws the images the GitHub pipeline could not (LLM_PROVIDER=gemini has no
// image model) through Codex CLI logged into Влад's ChatGPT account, on his Mac.
// No OpenAI API key involved: Codex's built-in image_gen runs on the ChatGPT plan.
//
// For every post in the LIVE server snapshot that has <!-- IMG: ... --> markers
// (or no cover at all, published since CUTOFF), it:
//   1. generates each image with `codex exec` (cover style from cover-style.ts),
//   2. uploads it to /var/www/static/blog-images/<slug>/ on the VPS,
//   3. swaps markers for <img> in content_md / content_html, sets cover_image,
//   4. re-pulls the snapshot, patches only those posts and ships it back.
// Supabase rows are updated too when reachable (best effort).
//
//   npx tsx scripts/mac-images.ts [--dry-run] [--limit 3]
// Runs daily from launchd (scripts/launchd/ru.vladlyamin.blog-images.plist).

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { buildCoverPrompt, buildInlinePrompt } from "../lib/pipeline/cover-style";

const VPS = "root@5.42.111.39";
const SNAP_REMOTE = "/var/www/lvmn-site/data/posts-snapshot.json";
const IMG_REMOTE = "/var/www/static/blog-images";
const SITE = "https://vladlyamin.ru";
const CUTOFF = "2026-12-03"; // posts before this already have their images
const CODEX = process.env.CODEX_BIN || path.join(os.homedir(), ".local/bin/codex");
const CODEX_MODEL = process.env.CODEX_IMAGE_MODEL || "gpt-5.6-sol";
const MARKER_RE = /<!-- IMG: ([\s\S]*?) -->/g;

type Post = {
  slug: string;
  title: string;
  content_md: string;
  content_html: string | null;
  cover_image: string | null;
  published_at?: string;
};

const sh = (cmd: string, args: string[], input?: string) =>
  execFileSync(cmd, args, { encoding: "utf8", input, maxBuffer: 64 * 1024 * 1024 });

function pullSnapshot(): Post[] {
  return JSON.parse(sh("ssh", [VPS, `cat ${SNAP_REMOTE}`]));
}

function codexImage(prompt: string, outFile: string): void {
  const work = fs.mkdtempSync(path.join(os.tmpdir(), "blog-img-"));
  const task =
    "Use the built-in image_gen tool to generate exactly one image for this prompt. " +
    "Landscape 16:9. No text, letters or logos in the image. " +
    "Copy the resulting PNG to ./out.png and reply only with the path.\n\nPROMPT:\n" +
    prompt;
  execFileSync(CODEX, ["exec", "--skip-git-repo-check", "-s", "workspace-write", "-m", CODEX_MODEL, "-C", work, task], {
    stdio: ["ignore", "ignore", "ignore"],
    timeout: 10 * 60_000,
  });
  const out = path.join(work, "out.png");
  if (!fs.existsSync(out) || fs.statSync(out).size < 10_000) {
    throw new Error(`Codex produced no image for: ${prompt.slice(0, 80)}`);
  }
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  // PNG from image_gen is ~1.8 MB; JPEG q82 keeps the look at a fraction of the weight.
  sh("sips", ["-s", "format", "jpeg", "-s", "formatOptions", "82", out, "--out", outFile]);
  fs.rmSync(work, { recursive: true, force: true });
}

function upload(localDir: string, slug: string): void {
  sh("ssh", [VPS, `mkdir -p ${IMG_REMOTE}/${slug}`]);
  sh("rsync", ["-a", "--partial", `${localDir}/`, `${VPS}:${IMG_REMOTE}/${slug}/`]);
}

const escapeAttr = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

async function run() {
  const dryRun = process.argv.includes("--dry-run");
  const limitArg = process.argv.indexOf("--limit");
  const limit = limitArg > 0 ? Number(process.argv[limitArg + 1]) : 5;

  const todo = pullSnapshot().filter(
    (p) =>
      p.content_md?.includes("<!-- IMG:") ||
      (!p.cover_image && String(p.published_at ?? "") >= CUTOFF),
  ).slice(0, limit);
  if (todo.length === 0) return console.log("No posts waiting for images");
  console.log(`Posts waiting for images: ${todo.map((p) => p.slug).join(", ")}`);
  if (dryRun) return;

  const patched = new Map<string, Pick<Post, "content_md" | "content_html" | "cover_image">>();
  for (const post of todo) {
    const localDir = path.join(os.tmpdir(), "blog-images", post.slug);
    const markers = [...post.content_md.matchAll(MARKER_RE)].map((m) => m[1].trim());
    // No markers (images were dropped before this script existed): cover from the title.
    const jobs = markers.length ? markers : [post.title];
    const urls: string[] = [];
    for (let i = 0; i < jobs.length; i++) {
      const file = path.join(localDir, `img-${i + 1}.jpg`);
      const prompt = i === 0 ? buildCoverPrompt(jobs[i]) : buildInlinePrompt(jobs[i]);
      console.log(`[${post.slug}] image ${i + 1}/${jobs.length}...`);
      codexImage(prompt, file);
      urls.push(`${SITE}/blog-images/${post.slug}/img-${i + 1}.jpg?v=${Date.now()}`);
    }
    upload(localDir, post.slug);

    let md = post.content_md;
    let html = post.content_html ?? "";
    markers.forEach((alt, i) => {
      const marker = `<!-- IMG: ${alt} -->`;
      md = md.replace(marker, `![${alt}](${urls[i]})`);
      html = html.replace(marker, `<p><img src="${urls[i]}" alt="${escapeAttr(alt)}"></p>`);
    });
    // Leftover markers whose text drifted (editor passes): drop them rather than loop forever.
    md = md.replace(MARKER_RE, "");
    html = html.replace(MARKER_RE, "");
    patched.set(post.slug, { content_md: md, content_html: html || null, cover_image: urls[0] });
    console.log(`[${post.slug}] done, cover ${urls[0]}`);
  }

  // Re-pull right before writing: the GitHub run may have added a post meanwhile.
  const fresh = pullSnapshot();
  const next = fresh.map((p) => (patched.has(p.slug) ? { ...p, ...patched.get(p.slug)! } : p));
  const tmp = path.join(os.tmpdir(), "posts-snapshot.json");
  fs.writeFileSync(tmp, JSON.stringify(next, null, 1), "utf8");
  sh("scp", ["-q", tmp, `${VPS}:${SNAP_REMOTE}.new`]);
  sh("ssh", [VPS, `cp ${SNAP_REMOTE} /root/posts-snapshot.prev.json && mv ${SNAP_REMOTE}.new ${SNAP_REMOTE}`]);
  console.log(`Snapshot updated on VPS for ${patched.size} post(s)`);

  if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_KEY) {
    try {
      const { supabase } = await import("../lib/supabase");
      for (const [slug, fields] of patched) {
        await supabase.from("lvmn_blog_posts").update(fields).eq("slug", slug);
      }
      console.log("Supabase rows updated");
    } catch (e) {
      console.warn("Supabase update skipped:", e instanceof Error ? e.message : e);
    }
  }
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
