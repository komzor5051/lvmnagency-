import test from "node:test";
import assert from "node:assert/strict";
import {
  aiContentAttribution, aiContentLink, aiContentStartPayload, aiContentScrollDepth,
  createAiContentTracker, createCampaignEventState, parseAiContentWord,
  AI_CONTENT_WORD_SLUGS, type CampaignProps,
} from "./ai-content-campaign";

const source = aiContentAttribution("?utm_source=instagram&utm_medium=chatplace&utm_campaign=ai-content&utm_content=golos-2811");

test("all seven words work without a reel date and preserve optional publication dates", () => {
  for (const word of AI_CONTENT_WORD_SLUGS) {
    for (const suffix of ["", "-2811"]) {
      const attribution = aiContentAttribution(`utm_campaign=ai-content&utm_content=${word}${suffix}`);
      assert.equal(attribution.reel_date, suffix ? "2811" : null);
      for (const position of ["top", "mid", "club"] as const) {
        const start = aiContentStartPayload(position, attribution);
        assert.equal(start, `ct_${position}_${word}${suffix}`);
        assert.ok(start.length <= 64);
        assert.match(start, /^[A-Za-z0-9_-]+$/);
      }
    }
  }
});

test("calendar validation and campaign isolation use safe fallback starts", () => {
  for (const content of ["post-0000", "video-3104", "rils-3212", "golos-2913", "shablon-<ддмм>", "private@example.com", "other-2811"]) {
    assert.equal(parseAiContentWord(content), null);
    assert.equal(aiContentStartPayload("club", aiContentAttribution(`utm_campaign=ai-content&utm_content=${content}`)), "ct_club");
  }
  assert.equal(parseAiContentWord("temy-2902")?.reel_date, "2902");
  for (const search of ["", "utm_content=post-2811", "utm_campaign=klod-guide&utm_content=post-2811"]) {
    assert.equal(aiContentStartPayload("top", aiContentAttribution(search)), "ct_top");
  }
});

test("only ct links to the exact target bot are rewritten and query/hash are stripped", () => {
  assert.deepEqual(aiContentLink("https://telegram.me/systemaiclubbot/?start=ct_mid&email=private@example.com#private", source), {
    href: "https://t.me/Systemaiclubbot?start=ct_mid_golos-2811", entrypoint: "mid", start_payload: "ct_mid_golos-2811",
  });
  for (const href of [
    "https://t.me/Systemaiclubbot?start=klod_guide",
    "https://t.me/Systemaiclubbot?start=ct_top&start=klod_guide",
    "https://t.me/Otherbot?start=ct_top", "https://t.me.evil.test/Systemaiclubbot?start=ct_top",
    "https://user:password@t.me/Systemaiclubbot?start=ct_top", "http://t.me/Systemaiclubbot?start=ct_top",
    "javascript:alert(1)", "/Systemaiclubbot?start=ct_top",
  ]) assert.equal(aiContentLink(href, source), null, href);
});

test("article depth excludes the rest of the page and clamps short/invalid geometry", () => {
  assert.equal(aiContentScrollDepth(800, 2000, 800), 0);
  assert.equal(aiContentScrollDepth(-200, 2000, 800), 50);
  assert.equal(aiContentScrollDepth(-1000, 2000, 800), 90);
  assert.equal(aiContentScrollDepth(-2000, 2000, 800), 100);
  assert.equal(aiContentScrollDepth(0, 200, 800), 100);
  assert.equal(aiContentScrollDepth(0, 0, 800), 0);
  assert.equal(aiContentScrollDepth(NaN, 200, 800), 0);
});

test("queued events survive SDK initialization, dedupe repeated scroll/click and React setup", () => {
  const first: Array<{ event: string; props: CampaignProps }> = [];
  const second: Array<{ event: string; props: CampaignProps }> = [];
  let ready = false;
  const sinks = [
    { id: "posthog", ready: () => ready, send: (event: string, props: CampaignProps) => { first.push({ event, props }); } },
    { id: "metrika", ready: () => true, send: (event: string, props: CampaignProps) => { second.push({ event, props }); } },
  ];
  const state = createCampaignEventState("test-page-view");
  const tracker = createAiContentTracker(source, "#stil", state, sinks);
  tracker.view(); tracker.view(); tracker.scroll(95); tracker.scroll(100);
  tracker.click("top"); tracker.click("top"); tracker.click("club");
  assert.equal(first.length, 0);
  assert.equal(second.length, 5);
  ready = true;
  tracker.flush(); tracker.flush();
  const afterStrictSetup = createAiContentTracker(source, "#stil", state, sinks);
  afterStrictSetup.view(); afterStrictSetup.scroll(100); afterStrictSetup.click("club");
  assert.deepEqual(first, second);
  assert.deepEqual(first.map((item) => item.event), ["ct_article_view", "ct_scroll_50", "ct_scroll_90", "ct_click_top", "ct_click_club"]);
  assert.equal(new Set(first.map((item) => item.props.$insert_id)).size, 5);
  assert.equal(first[0].props.anchor, "stil");
  assert.equal(first[4].props.start_payload, "ct_club_golos-2811");
});

test("events do not leak arbitrary query/hash values or fail navigation when a sink throws", () => {
  const events: CampaignProps[] = [];
  let failed = true;
  const tracker = createAiContentTracker(aiContentAttribution("utm_campaign=ai-content&utm_content=private@example.com&email=private@example.com"), "#private@example.com", createCampaignEventState("safe"), [
    { id: "sink", ready: () => true, send: (_event, props) => { if (failed) throw new Error("SDK unavailable"); events.push(props); } },
  ]);
  assert.doesNotThrow(() => tracker.view());
  failed = false;
  tracker.flush(); tracker.flush();
  assert.equal(events.length, 1);
  assert.equal(events[0].anchor, null);
  assert.equal(events[0].utm_content, null);
  assert.equal(events[0].$current_url, "https://vladlyamin.ru/blog/kontent-s-ii");
  assert.ok(!JSON.stringify(events).includes("private@example.com"));
});
