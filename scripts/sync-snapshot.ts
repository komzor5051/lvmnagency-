import { config } from "dotenv";
config({ path: ".env.local" });

// Merges Supabase posts into the LIVE snapshot pulled from the VPS and mirrors
// their images next to it. Used by the daily GitHub Actions pipeline.
//
// Why not export-posts.ts: since Nov 2026 some articles and edits exist only in
// the server snapshot (Supabase was paused). Overwriting the snapshot with a
// Supabase export would delete them. Here the server copy always wins; only
// slugs it does not have yet are added.
//
// Images: Supabase Storage URLs are rewritten to https://vladlyamin.ru/blog-images/...
// and downloaded into mirror/blog-images/ (nginx serves /var/www/static/blog-images/).
// Readers in RU and the VPS itself cannot rely on *.supabase.co, and serving
// from Supabase is what burnt the egress quota in Sep 2026.
//
//   npx tsx scripts/sync-snapshot.ts [--mirror-all]
//   in:  data/posts-snapshot.json (server copy)
//   out: data/posts-snapshot.json (merged), mirror/blog-images/**, new-slugs.txt

const STORAGE_RE =
  /https:\/\/[a-z0-9]+\.supabase\.co\/storage\/v1\/object\/public\/lvmn-blog-images\/(blog-images\/[^"'\s)\\]+)/g;

type Post = Record<string, unknown> & {
  slug: string;
  content_md?: string | null;
  content_html?: string | null;
  cover_image?: string | null;
  published_at?: string;
};

async function run() {
  const fs = await import("node:fs/promises");
  const path = await import("node:path");
  const { supabase } = await import("../lib/supabase");
  const site = (process.env.NEXT_PUBLIC_SITE_URL || "https://vladlyamin.ru").replace(/\/$/, "");
  const mirrorAll = process.argv.includes("--mirror-all");

  const snapFile = path.join(process.cwd(), "data", "posts-snapshot.json");
  const base: Post[] = JSON.parse(await fs.readFile(snapFile, "utf8"));
  if (!Array.isArray(base) || base.length === 0) {
    throw new Error("Server snapshot is empty — refusing to continue");
  }

  const { data, error } = await supabase
    .from("lvmn_blog_posts")
    .select("*")
    .eq("status", "published")
    .order("published_at", { ascending: false });
  if (error) throw new Error(`Supabase error: ${error.message}`);

  const known = new Set(base.map((p) => p.slug));
  const fresh = ((data ?? []) as Post[]).filter((p) => !known.has(p.slug));

  const toMirror = new Map<string, string>(); // rel path -> source url
  const rewrite = (s: string | null | undefined) =>
    s == null
      ? s
      : s.replace(STORAGE_RE, (url, rel: string) => {
          toMirror.set(rel, url);
          return `${site}/${rel}`;
        });
  const localise = (p: Post): Post => ({
    ...p,
    content_md: rewrite(p.content_md),
    content_html: rewrite(p.content_html),
    cover_image: rewrite(p.cover_image),
  });

  const merged = [...(mirrorAll ? base.map(localise) : base), ...fresh.map(localise)].sort(
    (a, b) => String(b.published_at ?? "").localeCompare(String(a.published_at ?? "")),
  );

  let ok = 0;
  const failed: string[] = [];
  for (const [rel, url] of toMirror) {
    const res = await fetch(url);
    if (!res.ok) {
      failed.push(`${res.status} ${rel}`);
      continue;
    }
    const out = path.join(process.cwd(), "mirror", rel);
    await fs.mkdir(path.dirname(out), { recursive: true });
    await fs.writeFile(out, Buffer.from(await res.arrayBuffer()));
    ok++;
  }
  if (failed.length) console.warn(`Image mirror failures:\n  ${failed.join("\n  ")}`);

  await fs.writeFile(snapFile, JSON.stringify(merged, null, 1), "utf8");
  await fs.writeFile("new-slugs.txt", fresh.map((p) => p.slug).join("\n"), "utf8");
  console.log(
    `Snapshot: ${base.length} on server + ${fresh.length} new = ${merged.length}. ` +
      `Images mirrored: ${ok}/${toMirror.size}. New: ${fresh.map((p) => p.slug).join(", ") || "none"}`,
  );
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
