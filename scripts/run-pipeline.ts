import { config } from "dotenv";
config({ path: ".env.local" });

async function run() {
  // Dynamic imports to ensure env vars are loaded first
  const { supabase } = await import("../lib/supabase");
  const { searchSources } = await import("../lib/researcher");
  const { writeArticle } = await import("../lib/pipeline/writer");
  const { runAllEditors } = await import("../lib/pipeline/editors");
  const { generateArticleImages } = await import("../lib/pipeline/image-generator");
  const { publishPost, DuplicateArticleError } = await import("../lib/pipeline/publisher");
  const { slugify } = await import("../lib/utils");

  console.log("1. Selecting topic...");
  const { data: topic } = await supabase
    .from("lvmn_blog_topics")
    .select("*")
    .eq("status", "pending")
    .order("score", { ascending: false })
    .limit(1)
    .single();

  if (!topic) { console.error("No pending topics!"); process.exit(1); }
  console.log(`   Topic: ${topic.title}`);

  // Mark as writing
  await supabase.from("lvmn_blog_topics").update({ status: "writing" }).eq("id", topic.id);

  console.log("2. Researching...");
  // Obsidian topics bring their own material; web search only adds links, so
  // fewer results and a failed search is not fatal for them.
  const query = `${topic.title} ${(topic.keywords ?? []).join(" ")}`;
  const sources = topic.research_md
    ? await searchSources(query, 3).catch((e) => {
        console.warn(`   Search failed, writing from the note only: ${e.message}`);
        return [];
      })
    : await searchSources(query, 6);
  if (topic.research_md) console.log(`   Material: Obsidian note ${topic.source_ref} (${topic.research_md.length} chars)`);
  console.log(`   Found ${sources.length} sources`);

  console.log("3. Writing draft (with image placeholders)...");
  const draft = await writeArticle({
    title: topic.title,
    angle: topic.angle ?? "",
    keywords: topic.keywords ?? [],
    sources,
    research: topic.research_md,
  });
  console.log(`   Draft: ${draft.length} chars`);

  // Show placeholders found
  const placeholders = (draft.match(/!\[IMG:/g) || []).length;
  console.log(`   Image placeholders found: ${placeholders}`);

  console.log("4. Editing (4 passes)...");
  const reference = [
    topic.research_md ?? "",
    ...sources.map((s: { title: string; url: string; summary: string }) => `[${s.title}](${s.url}): ${s.summary}`),
  ].filter(Boolean).join("\n\n");
  const edited = await runAllEditors(draft, reference);
  console.log(`   Edited: ${edited.length} chars`);

  const placeholdersAfterEdit = (edited.match(/!\[IMG:/g) || []).length;
  console.log(`   Placeholders preserved: ${placeholdersAfterEdit}`);

  console.log("5. Generating images...");
  const articleSlug = slugify(topic.title);
  const { markdown: withImages, coverImage } = await generateArticleImages(edited, articleSlug);
  console.log(`   Images done. Cover: ${coverImage ? "yes" : "no"}`);

  console.log("6. Publishing...");
  let slug: string;
  try {
    slug = await publishPost({
      topicId: topic.id,
      title: topic.title,
      content: withImages,
      tags: topic.keywords ?? [],
      coverImage,
    });
  } catch (err) {
    if (err instanceof DuplicateArticleError) {
      // Park the topic so the next run picks something else instead of
      // retrying it forever (and don't leave it stuck in "writing").
      await supabase.from("lvmn_blog_topics").update({ status: "duplicate" }).eq("id", topic.id);
      console.error(`   Not published — ${err.message}`);
      console.error(`   Topic marked as "duplicate".`);
      process.exit(1);
    }
    await supabase.from("lvmn_blog_topics").update({ status: "pending" }).eq("id", topic.id);
    throw err;
  }
  console.log(`   Published: /blog/${slug}`);

  console.log("\nDone! Check the blog at http://localhost:3000/blog/" + slug);
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
