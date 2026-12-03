# Reviewed blog edits

Store approved article records in `data/editorial-posts.json` when the database
still contains an older version. The runtime imports this file at build time,
separately from the generated `data/posts-snapshot.json`. An automated snapshot
upload cannot overwrite the approved title, body, date, or publication status.

`lib/post-sources.ts` applies the same precedence to runtime reads and exports:

1. Canonical records from `data/editorial-posts.json` win by slug.
2. Snapshot records marked `editorial_override: true` win over database records.
3. Database records win other duplicates; snapshot-only posts are retained.

Posts are sorted by publication date after merging. Newer articles still appear
above the approved article. Unpublished overrides survive export and are filtered
from public lists after merging. Corrupt snapshot or editorial JSON aborts the
export before replacing the snapshot.

To return an article to database control, synchronize and verify its approved
record in Supabase first, then remove its canonical record and any snapshot flag
and deploy. `editorial_override` is local metadata, not a Supabase column.

After releasing an editorial update, verify the article and blog list immediately
and after the 60-second runtime cache and 60-second ISR interval have elapsed.
Trigger regeneration and check again once it has completed. A check immediately
after a build alone does not prove that subsequent DB reads preserve the edit.

On 2026-12-03 these rules were added for `registratsiya-v-claude-iz-rossii`. Its
approved publication date remains 2026-12-02. Previously a September database copy
replaced the approved snapshot record when the blog regenerated. A snapshot flag
alone also proved insufficient: an overlapping publication workflow downloaded
the snapshot before deployment, then uploaded that older copy after deployment,
losing the flag. The canonical file removes that race for approved articles.
