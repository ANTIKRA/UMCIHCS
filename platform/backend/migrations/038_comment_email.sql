ALTER TABLE website_comments ADD COLUMN IF NOT EXISTS email varchar(254);
ALTER TABLE website_news_events ADD COLUMN IF NOT EXISTS thumbnail bytea;
ALTER TABLE website_news_events ADD COLUMN IF NOT EXISTS thumbnail_type text;
