import { config } from "dotenv";
import { mergePostSources } from "../lib/post-sources";
import type { BlogPost } from "../lib/posts";
config({ path: ".env.local" });

// Exports published DB posts while preserving snapshot-only articles and local
// editorial overrides, including unpublished overrides. Run before every deploy:
//   npx tsx scripts/export-posts.ts

async function run() {
  const { supabase } = await import("../lib/supabase");
  const fs = await import("node:fs/promises");
  const path = await import("node:path");

  const { data: posts, error } = await supabase
    .from("lvmn_blog_posts")
    .select("*")
    .eq("status", "published")
    .order("published_at", { ascending: false });

  if (error) throw new Error(`Supabase error: ${error.message}`);
  if (!posts || posts.length === 0) throw new Error("No published posts returned — aborting to avoid an empty snapshot");

  const outDir = path.join(process.cwd(), "data");
  await fs.mkdir(outDir, { recursive: true });
  const outFile = path.join(outDir, "posts-snapshot.json");
  let snapshot: BlogPost[] = [];
  try {
    snapshot = JSON.parse(await fs.readFile(outFile, "utf8")) as BlogPost[];
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }
  if (!Array.isArray(snapshot)) throw new Error("Existing snapshot must be an array — refusing to overwrite it");
  let editorial: BlogPost[] = [];
  try {
    editorial = JSON.parse(await fs.readFile(path.join(outDir, "editorial-posts.json"), "utf8")) as BlogPost[];
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }
  if (!Array.isArray(editorial)) throw new Error("Editorial posts must be an array — refusing to overwrite the snapshot");
  const merged = mergePostSources(posts as BlogPost[], snapshot, editorial);
  const temporary = `${outFile}.tmp`;
  await fs.writeFile(temporary, JSON.stringify(merged, null, 1), "utf8");
  await fs.rename(temporary, outFile);
  console.log(`Snapshot written: ${outFile} (${merged.length} posts)`);
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
