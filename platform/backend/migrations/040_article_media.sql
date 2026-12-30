CREATE TABLE IF NOT EXISTS article_media (
  id uuid PRIMARY KEY,
  article_id uuid NOT NULL REFERENCES website_articles(id) ON DELETE CASCADE,
  filename text NOT NULL,
  content_type text NOT NULL,
  content bytea NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS article_media_article_id_idx ON article_media(article_id);
