-- Run in a PostHog SQL insight. Set the same reporting period for all exports.
-- {filters} is supplied by the insight date controls, not a string replacement.
-- Use one explicit UTC [from, to) window in the exported JSON envelope.
-- These page_view_id values are the authorized launch QA; exclude both.
SELECT
    coalesce(properties.utm_content, '(unattributed)') AS utm_content,
    properties.word_slug AS word_slug,
    properties.reel_date AS reel_date,
    uniqExactIf(properties.page_view_id, event = 'ct_article_view') AS article_views,
    uniqExactIf(properties.page_view_id, event = 'ct_scroll_50') AS reached_50,
    uniqExactIf(properties.page_view_id, event = 'ct_scroll_90') AS reached_90,
    uniqExactIf(properties.page_view_id, event = 'ct_scroll_90' AND properties.entry_via_anchor = true) AS reached_90_from_anchor,
    uniqExactIf(properties.page_view_id, event = 'ct_click_top') AS clicks_top,
    uniqExactIf(properties.page_view_id, event = 'ct_click_mid') AS clicks_mid,
    uniqExactIf(properties.page_view_id, event = 'ct_click_club') AS clicks_club,
    uniqExactIf(properties.page_view_id, event IN ('ct_click_top', 'ct_click_mid', 'ct_click_club')) AS bot_clicking_pageviews
FROM events
WHERE properties.campaign = 'ai-content'
  AND properties.page_slug = 'kontent-s-ii'
  AND properties.schema_version = 1
  AND properties.page_view_id IS NOT NULL
  AND properties.page_view_id NOT IN (
    '7be7c226-53ca-47f6-aa99-81bb3fa2acfb',
    'c3931f78-b7c5-4e6d-ba01-53be40d944e2'
  )
  AND event IN ('ct_article_view', 'ct_scroll_50', 'ct_scroll_90', 'ct_click_top', 'ct_click_mid', 'ct_click_club')
  AND {filters}
GROUP BY utm_content, word_slug, reel_date
ORDER BY utm_content
