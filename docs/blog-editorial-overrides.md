# Reviewed blog edits in the deployed snapshot

The runtime normally prefers Supabase rows over duplicate snapshot rows. A
reviewed article that has not been synchronized to Supabase must have
`editorial_override: true` in `data/posts-snapshot.json`. This selects the complete
snapshot record, including its title, body, date, and publication status.

`lib/post-sources.ts` applies the same rule to runtime reads and
`scripts/export-posts.ts`. Exports retain snapshot-only posts and editorial
overrides. A corrupt existing snapshot aborts the export instead of discarding
local edits. Unpublished overrides remain in the file and are filtered from the
public list after merging.

The override remains active until explicitly removed. To return an article to
database control, synchronize and verify its reviewed content in Supabase first,
then remove the snapshot flag and deploy. The flag is local metadata, not a
Supabase column; do not include it in a database write.

After releasing an editorial update, verify the article and blog list immediately
and after the 60-second runtime cache and 60-second ISR interval have elapsed.
Trigger regeneration and check again once it has completed. A check immediately
after a build alone does not prove that subsequent DB reads preserve the edit.

On 2026-12-03 this rule was added for `registratsiya-v-claude-iz-rossii`. Its approved
publication date remains 2026-12-02. The previous runtime restored a September DB
copy despite the correct deployed snapshot; the static homepage stayed correct
while the regenerated blog and article reverted.
