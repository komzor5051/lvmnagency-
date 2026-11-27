import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

function run(directory: string, args: string[]) {
  return spawnSync(path.resolve("node_modules/.bin/tsx"), [path.resolve("scripts/prepare-ai-content-release.ts"), ...args], {
    cwd: directory, encoding: "utf8", env: { ...process.env, SUPABASE_URL: "", SUPABASE_SERVICE_KEY: "" },
  });
}

test("analytics release preserves the production snapshot and emits no article or database payload", async () => {
  const fixture = await fs.mkdtemp(path.join(os.tmpdir(), "ai-content-release-test-"));
  try {
    const article = JSON.parse(await fs.readFile("docs/ai-content-2026-11-27/article.json", "utf8"));
    article.content_html += "<p>Production-only editorial change</p>";
    const other = { slug: "klod-guide", content_html: "unchanged", custom: 42 };
    const input = path.join(fixture, "production-copy.json");
    const raw = JSON.stringify([other, article]);
    await fs.writeFile(input, raw);
    const result = run(fixture, ["--snapshot-source", input]);
    assert.equal(result.status, 0, result.stderr);
    assert.equal(JSON.parse(result.stdout).action, "analytics_review_only");
    assert.equal(await fs.readFile(input, "utf8"), raw);
    const out = path.join(fixture, "docs/ai-content-2026-11-27");
    assert.deepEqual(await fs.readdir(out), ["release-review.json"]);
    const manifest = JSON.parse(await fs.readFile(path.join(out, "release-review.json"), "utf8"));
    assert.equal(manifest.content_changes, false);
    assert.equal(manifest.database_writes, false);
    assert.match(manifest.article.content_html_sha256, /^[0-9a-f]{64}$/);
  } finally {
    await fs.rm(fixture, { recursive: true, force: true });
  }
});

test("release refuses old publication flags and missing production articles before any output", async () => {
  const fixture = await fs.mkdtemp(path.join(os.tmpdir(), "ai-content-release-test-"));
  try {
    assert.match(run(fixture, ["--publish-db"]).stderr, /Content publication is disabled/);
    assert.match(run(fixture, ["--published-at", "2000-01-01T00:00:00Z"]).stderr, /Content publication is disabled/);
    assert.match(run(fixture, []).stderr, /fresh read-only production snapshot/);
    const input = path.join(fixture, "production-copy.json");
    await fs.writeFile(input, "[]");
    assert.match(run(fixture, ["--snapshot-source", input]).stderr, /exactly one existing production article/);
    assert.deepEqual(await fs.readdir(fixture), ["production-copy.json"]);
  } finally {
    await fs.rm(fixture, { recursive: true, force: true });
  }
});
