/** Analytics-only review manifest. No network, database writes or content output. */
import fs from "node:fs/promises";
import path from "node:path";
import { createHash } from "node:crypto";
import { AI_CONTENT_ANCHORS, AI_CONTENT_ARTICLE_SLUG } from "../lib/ai-content-campaign";
import type { BlogPost } from "../lib/posts";

function value(flag: string): string | undefined {
  const i = process.argv.indexOf(flag);
  return i < 0 ? undefined : process.argv[i + 1];
}

async function main() {
  if (process.argv.includes("--publish-db") || process.argv.includes("--published-at")) {
    throw new Error("Content publication is disabled: the article already exists on production");
  }
  const snapshotSource = value("--snapshot-source");
  if (!snapshotSource) throw new Error("Pass --snapshot-source with a fresh read-only production snapshot");
  const raw = await fs.readFile(snapshotSource, "utf8");
  const posts = JSON.parse(raw) as BlogPost[];
  if (!Array.isArray(posts)) throw new Error("Snapshot must be a JSON array");
  const matching = posts.filter(post => post.slug === AI_CONTENT_ARTICLE_SLUG);
  if (matching.length !== 1) throw new Error("Expected exactly one existing production article; no content will be seeded");
  const article = matching[0];
  const html = article.content_html;
  if (!html) throw new Error("Production article has no HTML");
  for (const anchor of Object.values(AI_CONTENT_ANCHORS)) {
    if (!new RegExp(`id=["']${anchor}["']`).test(html)) throw new Error(`Missing production anchor ${anchor}`);
  }
  for (const place of ["top", "mid", "club"]) {
    if (!html.includes(`Systemaiclubbot?start=ct_${place}`)) throw new Error(`Missing production CTA ct_${place}`);
  }
  const manifest = {
    action: "analytics_review_only",
    published: false,
    content_changes: false,
    database_writes: false,
    article: {
      slug: article.slug,
      source: path.resolve(snapshotSource),
      source_sha256: createHash("sha256").update(raw).digest("hex"),
      content_html_sha256: createHash("sha256").update(html).digest("hex"),
      published_at: article.published_at,
    },
    additions: ["lib/ai-content-campaign.ts", "components/AiContentArticleAnalytics.tsx"],
    targeted_edits: [
      "Current production app/blog/[slug]/page.tsx: import and mount AiContentArticleAnalytics only for kontent-s-ii, within .blog-prose page",
      "Current production app/blog/blog.css: merge only reviewed campaign CTA and prompt wrapping rules if needed",
    ],
    excluded: ["data/posts-snapshot.json", "docs/ai-content-2026-11-27/article.json", "lib/posts.ts dev preview", "all unrelated dirty files"],
    release_gates: ["Explicit approval", "Clean release base with full typecheck and build", "Production content hash unchanged", "Live UTM and event QA"],
  };
  const directory = path.join(process.cwd(), "docs/ai-content-2026-11-27");
  await fs.mkdir(directory, { recursive: true });
  const manifestFile = path.join(directory, "release-review.json");
  if (path.resolve(snapshotSource) === manifestFile) throw new Error("Source and manifest must differ");
  await fs.writeFile(manifestFile, JSON.stringify(manifest, null, 2) + "\n");
  console.log(JSON.stringify({ action: manifest.action, manifestFile, published: false }, null, 2));
}

main().catch(error => { console.error(error.message); process.exitCode = 1; });
