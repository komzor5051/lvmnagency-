/** Campaign URLs and event state. Pure functions also used by offline QA. */
export const AI_CONTENT_ARTICLE_SLUG = "kontent-s-ii";
export const AI_CONTENT_ARTICLE_PATH = `/blog/${AI_CONTENT_ARTICLE_SLUG}`;
export const AI_CONTENT_CAMPAIGN = "ai-content";
export const AI_CONTENT_WORD_SLUGS = [
  "post", "video", "golos", "tekst", "rils", "temy", "shablon",
] as const;
export const AI_CONTENT_ANCHORS = {
  golos: "stil", rils: "klienty", post: "golosovaya", shablon: "brif",
  tekst: "intervyu", temy: "temy", video: "narezka",
} as const;

export type AiContentWord = (typeof AI_CONTENT_WORD_SLUGS)[number];
export type AiContentEntrypoint = "top" | "mid" | "club";
export type CampaignProps = Record<string, string | number | boolean | null>;

export interface AiContentAttribution {
  utm_content: string | null;
  word_slug: AiContentWord | null;
  reel_date: string | null;
  utm_source: "instagram" | null;
  utm_medium: "chatplace" | null;
  utm_campaign: "ai-content" | null;
  attribution_status: "attributed" | "missing_campaign" | "other_campaign" | "invalid_content";
}

export function parseAiContentWord(value: string): {
  utm_content: string;
  word_slug: AiContentWord;
  reel_date: string | null;
} | null {
  const match = /^(post|video|golos|tekst|rils|temy|shablon)(?:-(\d{2})(\d{2}))?$/.exec(value);
  if (!match) return null;
  if (!match[2]) return { utm_content: value, word_slug: match[1] as AiContentWord, reel_date: null };
  const day = Number(match[2]);
  const month = Number(match[3]);
  // ddmm has no year; 29 February is valid, 31 April is not.
  const days = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (month < 1 || month > 12 || day < 1 || day > days[month - 1]) return null;
  return { utm_content: value, word_slug: match[1] as AiContentWord, reel_date: match[2] + match[3] };
}

export function aiContentAttribution(search: string): AiContentAttribution {
  const params = new URLSearchParams(search);
  const campaign = params.get("utm_campaign");
  const source = campaign === AI_CONTENT_CAMPAIGN
    ? parseAiContentWord(params.get("utm_content") ?? "")
    : null;
  return {
    utm_content: source?.utm_content ?? null,
    word_slug: source?.word_slug ?? null,
    reel_date: source?.reel_date ?? null,
    utm_source: params.get("utm_source") === "instagram" ? "instagram" : null,
    utm_medium: params.get("utm_medium") === "chatplace" ? "chatplace" : null,
    utm_campaign: campaign === AI_CONTENT_CAMPAIGN ? AI_CONTENT_CAMPAIGN : null,
    attribution_status: !campaign ? "missing_campaign"
      : campaign !== AI_CONTENT_CAMPAIGN ? "other_campaign"
        : source ? "attributed" : "invalid_content",
  };
}

export function aiContentStartPayload(entrypoint: AiContentEntrypoint, source: AiContentAttribution): string {
  return `ct_${entrypoint}${source.utm_content ? `_${source.utm_content}` : ""}`;
}

/** Recognize only this bot's campaign links; never rewrite klod_guide links. */
export function aiContentLink(href: string, source: AiContentAttribution): {
  href: string;
  entrypoint: AiContentEntrypoint;
  start_payload: string;
} | null {
  let url: URL;
  try { url = new URL(href); } catch { return null; }
  if (url.protocol !== "https:" || url.username || url.password || url.port) return null;
  if (!["t.me", "telegram.me"].includes(url.hostname)) return null;
  if (url.pathname.replace(/\/$/, "").toLowerCase() !== "/systemaiclubbot") return null;
  const starts = url.searchParams.getAll("start");
  if (starts.length !== 1) return null;
  const match = /^ct_(top|mid|club)(?:_(.+))?$/.exec(starts[0]);
  if (!match || (match[2] && !parseAiContentWord(match[2]))) return null;
  const entrypoint = match[1] as AiContentEntrypoint;
  const start_payload = aiContentStartPayload(entrypoint, source);
  // Do not forward arbitrary query parameters, credentials or fragments.
  return { href: `https://t.me/Systemaiclubbot?start=${start_payload}`, entrypoint, start_payload };
}

/** Percent of article body reached by the bottom of the viewport. */
export function aiContentScrollDepth(top: number, height: number, viewportHeight: number): number {
  if (!Number.isFinite(top) || !Number.isFinite(height) || !Number.isFinite(viewportHeight)) return 0;
  if (height <= 0 || viewportHeight <= 0) return 0;
  return Math.max(0, Math.min(100, ((viewportHeight - top) / height) * 100));
}

export interface CampaignSink {
  id: string;
  ready(): boolean;
  send(event: string, props: CampaignProps): void;
}

export interface CampaignEventState {
  pageViewId: string;
  events: Map<string, { event: string; props: CampaignProps; delivered: Set<string> }>;
}

export function createCampaignEventState(pageViewId: string): CampaignEventState {
  return { pageViewId, events: new Map() };
}

/** Keep each event until each configured SDK is ready; dedupe per SDK. */
export function createAiContentTracker(
  source: AiContentAttribution,
  hash: string,
  state: CampaignEventState,
  sinks: CampaignSink[],
) {
  const candidate = hash.replace(/^#/, "");
  const anchor = Object.values(AI_CONTENT_ANCHORS).find((value) => value === candidate) ?? null;
  const common: CampaignProps = {
    ...source,
    campaign: AI_CONTENT_CAMPAIGN,
    article_slug: AI_CONTENT_ARTICLE_SLUG,
    page_slug: AI_CONTENT_ARTICLE_SLUG,
    page_path: AI_CONTENT_ARTICLE_PATH,
    // Override PostHog's automatic URL for these events: no arbitrary query/PII.
    $current_url: `https://vladlyamin.ru${AI_CONTENT_ARTICLE_PATH}`,
    $pathname: AI_CONTENT_ARTICLE_PATH,
    page_view_id: state.pageViewId,
    anchor,
    entry_via_anchor: Boolean(hash),
    schema_version: 1,
  };

  function flush() {
    for (const item of state.events.values()) {
      for (const sink of sinks) {
        if (item.delivered.has(sink.id)) continue;
        try {
          if (!sink.ready()) continue;
          sink.send(item.event, item.props);
          item.delivered.add(sink.id);
        } catch {
          // Analytics must never interrupt a reader's navigation.
        }
      }
    }
  }

  function emit(key: string, event: string, extra: CampaignProps = {}) {
    if (!state.events.has(key)) {
      state.events.set(key, {
        event,
        props: { ...common, ...extra, $insert_id: `${state.pageViewId}:${key}` },
        delivered: new Set(),
      });
    }
    flush();
  }

  return {
    flush,
    view: () => emit("view", "ct_article_view"),
    scroll: (depth: number) => {
      for (const threshold of [50, 90]) {
        if (depth >= threshold) emit(`scroll_${threshold}`, `ct_scroll_${threshold}`, { scroll_percent: threshold });
      }
    },
    click: (entrypoint: AiContentEntrypoint) => emit(`bot_${entrypoint}`, `ct_click_${entrypoint}`, {
      entrypoint,
      button_place: entrypoint,
      start_payload: aiContentStartPayload(entrypoint, source),
    }),
  };
}
