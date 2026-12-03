export interface PostSource {
  slug: string;
  status: string;
  published_at: string;
  /** Keep a reviewed snapshot edit until it is explicitly reconciled with the DB. */
  editorial_override?: boolean;
}

// Database rows normally win. Reviewed snapshot edits must survive both runtime
// refreshes and snapshot exports, even when the DB still contains an older copy.
// Keep unpublished overrides here; callers filter published posts for display.
export function mergePostSources<T extends PostSource>(database: T[], snapshot: T[], editorial: T[] = []): T[] {
  const posts = new Map(database.map((post) => [post.slug, post]));
  for (const post of snapshot) {
    if (post.editorial_override === true || !posts.has(post.slug)) {
      posts.set(post.slug, post);
    }
  }
  // Editorial records live outside the generated snapshot, so a concurrent
  // snapshot upload cannot restore a stale database version of these articles.
  for (const post of editorial) posts.set(post.slug, post);
  return [...posts.values()].sort((a, b) => String(b.published_at).localeCompare(String(a.published_at)));
}
