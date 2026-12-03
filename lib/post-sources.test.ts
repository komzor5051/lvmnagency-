import assert from "node:assert/strict";
import test from "node:test";
import { mergePostSources, type PostSource } from "./post-sources";

const slug = "registratsiya-v-claude-iz-rossii";
type FixturePost = PostSource & { title: string; content_html: string };
const reviewed: FixturePost = {
  slug,
  status: "published",
  published_at: "2026-12-02T13:13:02.684Z",
  title: "Reviewed article",
  content_html: '<div class="claude-access-guide">Reviewed content</div>',
  editorial_override: true,
};
const snapshot = [reviewed, {
  ...reviewed,
  slug: "snapshot-only",
  published_at: "2026-11-26T10:00:00.000Z",
  editorial_override: undefined,
}];
const stale = {
  ...reviewed,
  editorial_override: undefined,
  title: "Регистрация в Claude из России: рабочий маршрут и почему банят",
  published_at: "2026-09-22T06:30:00+00:00",
  content_html: "<p>Old database version</p>",
};

test("the reviewed article stays first with its current text when stale DB data returns", () => {
  const result = mergePostSources([stale], snapshot);
  assert.equal(result[0].slug, slug);
  assert.equal(result.filter((post) => post.slug === slug).length, 1);
  assert.equal(result[0].published_at, "2026-12-02T13:13:02.684Z");
  assert.equal(result[0].title, reviewed.title);
  assert.match(result[0].content_html, /claude-access-guide/);
});

test("export and reload cycles retain the override and snapshot-only articles", () => {
  let exported = snapshot;
  for (let cycle = 0; cycle < 3; cycle++) {
    exported = JSON.parse(JSON.stringify(mergePostSources([stale], exported)));
  }
  assert.equal(exported.length, snapshot.length);
  assert.deepEqual(exported.find((post) => post.slug === slug), reviewed);
});

test("canonical editorial content survives an automated snapshot replacement without override metadata", () => {
  const automatedSnapshot = [stale, snapshot[1]];
  const newArticle = { ...stale, slug: "newly-published", published_at: "2026-12-03T02:26:26.466Z" };
  const canonical = { ...reviewed, editorial_override: undefined };
  const result = mergePostSources([newArticle, stale], automatedSnapshot, [canonical]);
  assert.equal(result[0].slug, newArticle.slug);
  assert.deepEqual(result[1], canonical);
  assert.equal(result.filter((post) => post.slug === slug).length, 1);
});

test("unmarked posts still use DB updates and new DB posts are included", () => {
  const local = { slug: "ordinary", status: "published", published_at: "2026-11-01", title: "Old" };
  const remote = { ...local, title: "Updated" };
  const added = { ...remote, slug: "new", published_at: "2026-12-03" };
  assert.deepEqual(mergePostSources([remote, added], [local]), [added, remote]);
});

test("unpublished editorial overrides survive export so they cannot reappear from the DB", () => {
  const unpublished = { ...reviewed, status: "draft" };
  const exported = JSON.parse(JSON.stringify(mergePostSources([stale], [unpublished])));
  assert.equal(exported[0].status, "draft");
  assert.equal(mergePostSources([stale], exported).filter((post) => post.status === "published").length, 0);
});

test("a DB outage preserves all published snapshot posts without mutating either source", () => {
  const before = JSON.stringify(snapshot);
  const result = mergePostSources([], snapshot);
  assert.equal(result.length, snapshot.length);
  assert.equal(result[0].slug, slug);
  assert.equal(JSON.stringify(snapshot), before);
});
