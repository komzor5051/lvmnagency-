import { config } from "dotenv";
config({ path: ".env.local" });

// Sends a Telegram announcement for every slug in new-slugs.txt (written by
// sync-snapshot.ts) that is not yet marked telegram_sent. Skips quietly when
// the bot is not configured, so the pipeline still publishes articles.
//   npx tsx scripts/announce-new.ts

async function run() {
  const fs = await import("node:fs/promises");
  const token = process.env.TELEGRAM_BOT_TOKEN ?? "";
  const channel = process.env.TELEGRAM_CHANNEL_ID ?? "";
  if (!token || !channel) {
    console.log("TELEGRAM_BOT_TOKEN / TELEGRAM_CHANNEL_ID not set — skipping announcements");
    return;
  }

  const slugs = (await fs.readFile("new-slugs.txt", "utf8").catch(() => ""))
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
  if (slugs.length === 0) {
    console.log("No new articles to announce");
    return;
  }

  const { supabase } = await import("../lib/supabase");
  const { sendTelegramAnnouncement } = await import("../lib/pipeline/telegram");
  for (const slug of slugs) {
    const { data } = await supabase
      .from("lvmn_blog_posts")
      .select("telegram_sent")
      .eq("slug", slug)
      .maybeSingle();
    if (data?.telegram_sent) {
      console.log(`Already announced: ${slug}`);
      continue;
    }
    await sendTelegramAnnouncement(slug);
    console.log(`Announced: ${slug}`);
  }
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
