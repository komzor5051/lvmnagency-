"use client";

import { Suspense, useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import posthog from "posthog-js";
import { YM_COUNTER_ID } from "@/lib/metrika";
import type {} from "@/lib/analytics";
import {
  aiContentAttribution,
  aiContentLink,
  aiContentScrollDepth,
  createAiContentTracker,
  createCampaignEventState,
  type CampaignEventState,
} from "@/lib/ai-content-campaign";

function CampaignTracking() {
  const search = useSearchParams().toString();
  const state = useRef<{ key: string; events: CampaignEventState } | null>(null);

  useEffect(() => {
    const article = document.querySelector<HTMLElement>(".blog-prose");
    if (!article) return;
    const source = aiContentAttribution(search);
    const key = JSON.stringify(source);
    if (state.current?.key !== key) {
      const id = globalThis.crypto?.randomUUID?.() ?? `ac-${Date.now()}-${Math.random().toString(36).slice(2)}`;
      state.current = { key, events: createCampaignEventState(id) };
    }
    const tracker = createAiContentTracker(source, window.location.hash, state.current.events, [
      {
        id: "posthog",
        ready: () => Boolean(posthog.__loaded),
        send: (event, props) => { posthog.capture(event, props); },
      },
      {
        id: "metrika",
        ready: () => typeof window.ym === "function",
        send: (event, props) => { window.ym?.(YM_COUNTER_ID, "reachGoal", event, props); },
      },
    ]);

    function updateLinks() {
      article!.querySelectorAll<HTMLAnchorElement>("a[href]").forEach((link) => {
        const resolved = aiContentLink(link.href, source);
        if (resolved && link.href !== resolved.href) link.href = resolved.href;
      });
    }

    function click(event: MouseEvent) {
      if (event.type === "auxclick" && event.button !== 1) return;
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[href]") : null;
      if (!link || !article!.contains(link)) return;
      const resolved = aiContentLink(link.href, source);
      if (!resolved) return;
      // Resolve again at activation, including keyboard/middle-click navigation.
      link.href = resolved.href;
      tracker.click(resolved.entrypoint);
    }

    let frame: number | undefined;
    function measure() {
      frame = undefined;
      const bounds = article!.getBoundingClientRect();
      tracker.scroll(aiContentScrollDepth(bounds.top, bounds.height, window.innerHeight));
    }
    function scheduleMeasure() {
      if (frame === undefined) frame = window.requestAnimationFrame(measure);
    }

    tracker.view();
    updateLinks();
    scheduleMeasure();
    article.addEventListener("click", click);
    article.addEventListener("auxclick", click);
    window.addEventListener("scroll", scheduleMeasure, { passive: true });
    window.addEventListener("resize", scheduleMeasure);
    // Body HTML/copy controls and lazy images can move the article after mount.
    const resize = typeof ResizeObserver !== "undefined" ? new ResizeObserver(scheduleMeasure) : null;
    resize?.observe(article);
    const mutation = new MutationObserver(() => { updateLinks(); scheduleMeasure(); });
    mutation.observe(article, { childList: true, subtree: true });
    const readiness = window.setInterval(tracker.flush, 500);

    return () => {
      article.removeEventListener("click", click);
      article.removeEventListener("auxclick", click);
      window.removeEventListener("scroll", scheduleMeasure);
      window.removeEventListener("resize", scheduleMeasure);
      resize?.disconnect();
      mutation.disconnect();
      window.clearInterval(readiness);
      if (frame !== undefined) window.cancelAnimationFrame(frame);
    };
  }, [search]);

  return null;
}

export function AiContentArticleAnalytics() {
  return <Suspense fallback={null}><CampaignTracking /></Suspense>;
}
