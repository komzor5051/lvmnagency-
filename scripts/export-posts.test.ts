import test, { type TestContext } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import fs from "node:fs/promises";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import type { BlogPost } from "../lib/posts";

const exportScript = path.resolve("scripts/export-posts.ts");
const tsxCli = createRequire(path.resolve("package.json")).resolve("tsx/cli");

function post(slug: string, overrides: Partial<BlogPost> = {}): BlogPost {
  return {
    id: `id-${slug}`,
    slug,
    title: `Title for ${slug}`,
    meta_desc: "Description",
    content_md: "Article body",
    content_html: "<p>Article body</p>",
    cover_image: null,
    tags: ["Claude"],
    cta_url: null,
    status: "published",
    published_at: "2026-11-26T10:00:00Z",
    ...overrides,
  };
}

async function fixture(t: TestContext, database: BlogPost[], existing?: string, editorial?: string) {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), "export-posts-test-"));
  t.after(() => fs.rm(directory, { recursive: true, force: true }));
  const snapshotPath = path.join(directory, "data/posts-snapshot.json");
  const editorialPath = path.join(directory, "data/editorial-posts.json");
  if (existing !== undefined || editorial !== undefined) {
    await fs.mkdir(path.dirname(snapshotPath));
  }
  if (existing !== undefined) {
    await fs.writeFile(snapshotPath, existing);
  }
  if (editorial !== undefined) {
    await fs.writeFile(editorialPath, editorial);
  }

  const requests: { method: string | undefined; url: URL }[] = [];
  const server = createServer((request, response) => {
    const url = new URL(request.url ?? "/", "http://localhost");
    requests.push({ method: request.method, url });
    response.setHeader("Content-Type", "application/json");
    if (request.method !== "GET" || url.pathname !== "/rest/v1/lvmn_blog_posts") {
      response.writeHead(404).end(JSON.stringify({ message: "Unexpected request" }));
      return;
    }
    response.end(JSON.stringify(database));
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(async () => {
    server.closeAllConnections();
    await new Promise<void>((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
  });
  const address = server.address();
  assert.ok(address && typeof address !== "string");

  return {
    snapshotPath,
    editorialPath,
    async run() {
      // An empty temporary cwd prevents dotenv from reading project secrets.
      // Deliberately do not inherit the parent's environment or Node preload flags.
      const child = spawn(process.execPath, [tsxCli, exportScript], {
        cwd: directory,
        env: {
          PATH: path.dirname(process.execPath),
          NODE_ENV: "test",
          TSX_DISABLE_CACHE: "1",
          SUPABASE_URL: `http://127.0.0.1:${address.port}`,
          SUPABASE_SERVICE_KEY: "offline-test-key",
        },
        stdio: ["ignore", "pipe", "pipe"],
        timeout: 10_000,
      });
      let stdout = "";
      let stderr = "";
      child.stdout.setEncoding("utf8").on("data", (chunk) => { stdout += chunk; });
      child.stderr.setEncoding("utf8").on("data", (chunk) => { stderr += chunk; });
      const [code, signal] = await once(child, "close");
      assert.equal(signal, null, `Exporter was terminated: ${stderr}`);
      assert.equal(requests.length, 1, `Expected one local database request: ${stderr}`);
      const request = requests[0];
      assert.equal(request.method, "GET");
      assert.equal(request.url.pathname, "/rest/v1/lvmn_blog_posts");
      assert.equal(request.url.searchParams.get("select"), "*");
      assert.equal(request.url.searchParams.get("status"), "eq.published");
      assert.equal(request.url.searchParams.get("order"), "published_at.desc");
      return { code, stdout, stderr };
    },
  };
}

test("export preserves complete approved edits and snapshot-only articles against stale DB rows", async (t) => {
  const stale = post("claude-access", { published_at: "2026-09-22T10:00:00Z" });
  const approved = post(stale.slug, {
    title: "Reviewed Claude article",
    meta_desc: "Reviewed description",
    content_md: "Reviewed complete Markdown",
    content_html: "<p>Reviewed complete HTML</p>",
    cover_image: "/images/reviewed-cover.webp",
    tags: ["Claude", "Access"],
    cta_url: "/products/reviewed-guide",
    published_at: "2026-12-02T10:00:00Z",
    editorial_override: true,
  });
  const snapshotOnly = post("local-article", { published_at: "2026-11-28T10:00:00Z" });
  const currentDatabase = post("ordinary-article", { title: "Fresh DB title" });
  const hiddenOverride = post("withdrawn-article", {
    status: "draft",
    editorial_override: true,
    published_at: "2026-11-20T10:00:00Z",
  });
  const f = await fixture(t, [stale, currentDatabase, post(hiddenOverride.slug)], JSON.stringify([
    approved,
    snapshotOnly,
    post(currentDatabase.slug, { title: "Stale snapshot title" }),
    hiddenOverride,
  ]));

  const result = await f.run();
  assert.equal(result.code, 0, result.stderr);
  assert.deepEqual(JSON.parse(await fs.readFile(f.snapshotPath, "utf8")), [
    approved, snapshotOnly, currentDatabase, hiddenOverride,
  ]);
  assert.deepEqual(await fs.readdir(path.dirname(f.snapshotPath)), ["posts-snapshot.json"]);
});

for (const [label, raw] of [
  ["malformed JSON", "[\n  {\"slug\": \"reviewed-article\",\n"],
  ["non-array JSON", '{"slug":"reviewed-article","content_html":"preserve me"}\n'],
] as const) {
  test(`export refuses ${label} without changing existing snapshot bytes`, async (t) => {
    const f = await fixture(t, [post("database-article")], raw);
    const before = await fs.readFile(f.snapshotPath);
    const result = await f.run();
    assert.notEqual(result.code, 0);
    assert.match(result.stderr, label === "malformed JSON" ? /SyntaxError/ : /Existing snapshot must be an array/);
    assert.deepEqual(await fs.readFile(f.snapshotPath), before);
    assert.deepEqual(await fs.readdir(path.dirname(f.snapshotPath)), ["posts-snapshot.json"]);
  });
}

test("export creates a snapshot when no previous snapshot exists", async (t) => {
  const newest = post("newest", { published_at: "2026-12-02T10:00:00Z" });
  const older = post("older");
  const f = await fixture(t, [older, newest]);
  const result = await f.run();
  assert.equal(result.code, 0, result.stderr);
  assert.deepEqual(JSON.parse(await fs.readFile(f.snapshotPath, "utf8")), [newest, older]);
  assert.deepEqual(await fs.readdir(path.dirname(f.snapshotPath)), ["posts-snapshot.json"]);
});

test("canonical editorial records survive a stale unflagged snapshot and keep newer DB articles first", async (t) => {
  const stale = post("claude-access", { published_at: "2026-09-22T10:00:00Z" });
  const staleSnapshot = post(stale.slug, {
    title: "Old snapshot title without override flag",
    published_at: "2026-09-22T10:00:00Z",
  });
  const canonical = post(stale.slug, {
    title: "Approved canonical title",
    meta_desc: "Approved canonical description",
    content_md: "Approved complete canonical Markdown",
    content_html: "<p>Approved complete canonical HTML</p>",
    cover_image: "/images/canonical-cover.webp",
    tags: ["Claude", "Account access"],
    cta_url: "/products/canonical-guide",
    published_at: "2026-12-02T10:00:00Z",
  });
  const newest = post("new-database-article", { published_at: "2026-12-03T10:00:00Z" });
  const rawEditorial = JSON.stringify([canonical], null, 2);
  const f = await fixture(t, [stale, newest], JSON.stringify([staleSnapshot]), rawEditorial);

  const result = await f.run();
  assert.equal(result.code, 0, result.stderr);
  assert.deepEqual(JSON.parse(await fs.readFile(f.snapshotPath, "utf8")), [newest, canonical]);
  assert.equal(await fs.readFile(f.editorialPath, "utf8"), rawEditorial);
  assert.deepEqual(await fs.readdir(path.dirname(f.snapshotPath)), [
    "editorial-posts.json", "posts-snapshot.json",
  ]);
});

for (const [label, rawEditorial] of [
  ["malformed JSON", '[\n  {"slug": "canonical-article",\n'],
  ["non-array JSON", '{"slug":"canonical-article"}\n'],
] as const) {
  test(`export refuses canonical ${label} without changing existing snapshot bytes`, async (t) => {
    const existing = JSON.stringify([post("snapshot-article")], null, 2) + "\n";
    const f = await fixture(t, [post("database-article")], existing, rawEditorial);
    const before = await fs.readFile(f.snapshotPath);

    const result = await f.run();
    assert.notEqual(result.code, 0);
    assert.match(result.stderr, label === "malformed JSON" ? /SyntaxError/ : /must be an array/i);
    assert.deepEqual(await fs.readFile(f.snapshotPath), before);
    assert.equal(await fs.readFile(f.editorialPath, "utf8"), rawEditorial);
    assert.deepEqual(await fs.readdir(path.dirname(f.snapshotPath)), [
      "editorial-posts.json", "posts-snapshot.json",
    ]);
  });
}
