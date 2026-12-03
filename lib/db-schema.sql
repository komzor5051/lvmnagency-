CREATE TABLE lvmn_blog_topics (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title       TEXT NOT NULL,
  angle       TEXT,
  keywords    TEXT[] DEFAULT '{}',
  source      TEXT DEFAULT 'trend',
  score       INT DEFAULT 0,
  search_volume INT DEFAULT 0,
  status      TEXT DEFAULT 'pending',
  created_at  TIMESTAMPTZ DEFAULT now(),
  used_at     TIMESTAMPTZ,
  research_md TEXT,  -- source note text for Obsidian topics (scripts/obsidian-topics.ts)
  source_ref  TEXT   -- vault-relative path of that note
);

CREATE TABLE lvmn_blog_posts (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  topic_id      UUID REFERENCES lvmn_blog_topics(id),
  slug          TEXT UNIQUE NOT NULL,
  title         TEXT NOT NULL,
  meta_desc     TEXT,
  content_md    TEXT NOT NULL,
  content_html  TEXT,
  cover_image   TEXT,
  tags          TEXT[] DEFAULT '{}',
  cta_url       TEXT DEFAULT 'https://t.me/lyaminvl?text=Аудит',
  status        TEXT DEFAULT 'draft',
  published_at  TIMESTAMPTZ,
  telegram_sent BOOLEAN DEFAULT false,
  created_at    TIMESTAMPTZ DEFAULT now(),
  views         INT DEFAULT 0
);

CREATE INDEX idx_lvmn_topics_status_score ON lvmn_blog_topics(status, score DESC);
CREATE INDEX idx_lvmn_posts_status_published ON lvmn_blog_posts(status, published_at DESC);
CREATE INDEX idx_lvmn_posts_slug ON lvmn_blog_posts(slug);

CREATE OR REPLACE FUNCTION increment_lvmn_views(post_slug TEXT)
RETURNS void AS $$
BEGIN
  UPDATE lvmn_blog_posts SET views = views + 1 WHERE slug = post_slug;
END;
$$ LANGUAGE plpgsql;
