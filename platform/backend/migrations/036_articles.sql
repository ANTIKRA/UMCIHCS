CREATE TABLE IF NOT EXISTS website_articles (
 id uuid PRIMARY KEY,
 title varchar(180) NOT NULL,
 summary text NOT NULL DEFAULT '',
 body text NOT NULL,
 published boolean NOT NULL DEFAULT false,
 created_by uuid NOT NULL REFERENCES administrators(id),
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE website_articles ADD COLUMN IF NOT EXISTS thumbnail bytea;
ALTER TABLE website_articles ADD COLUMN IF NOT EXISTS thumbnail_type text;
CREATE TABLE IF NOT EXISTS website_comments (
 id uuid PRIMARY KEY, content_type text NOT NULL CHECK(content_type IN ('article','news_event')), content_id uuid NOT NULL,
 author varchar(100) NOT NULL, body varchar(2000) NOT NULL, status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected')),
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS website_comments_content_idx ON website_comments(content_type,content_id,status,created_at);
CREATE TABLE IF NOT EXISTS website_reactions (content_type text NOT NULL CHECK(content_type IN ('article','news_event')),content_id uuid NOT NULL,visitor_id uuid NOT NULL,created_at timestamptz NOT NULL DEFAULT now(),PRIMARY KEY(content_type,content_id,visitor_id));
CREATE TABLE IF NOT EXISTS newsletter_subscribers (id uuid PRIMARY KEY,email text NOT NULL UNIQUE,status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','subscribed','unsubscribed')),token_hash text NOT NULL,token_expires timestamptz NOT NULL,updated_at timestamptz NOT NULL DEFAULT now());
ALTER TABLE newsletter_subscribers ADD COLUMN IF NOT EXISTS token_purpose text NOT NULL DEFAULT 'confirm';
ALTER TABLE website_articles ADD COLUMN IF NOT EXISTS category text NOT NULL DEFAULT 'Industry Insights';
ALTER TABLE website_articles ADD COLUMN IF NOT EXISTS featured boolean NOT NULL DEFAULT false;
CREATE TABLE IF NOT EXISTS article_authors (
 id uuid PRIMARY KEY,
 full_name varchar(180) NOT NULL,
 designation varchar(180) NOT NULL DEFAULT '',
 organisation varchar(180) NOT NULL DEFAULT '',
 email varchar(254) NOT NULL,
 bio varchar(300) NOT NULL,
 expertise jsonb NOT NULL DEFAULT '[]'::jsonb,
 active boolean NOT NULL DEFAULT true,
 photo bytea,
 photo_type text,
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE website_articles ADD COLUMN IF NOT EXISTS author_id uuid REFERENCES article_authors(id);
ALTER TABLE website_articles ADD COLUMN IF NOT EXISTS tags jsonb NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE website_articles ADD COLUMN IF NOT EXISTS scheduled_at timestamptz;
CREATE TABLE IF NOT EXISTS newsletter_campaigns (id uuid PRIMARY KEY,subject varchar(180) NOT NULL,body text NOT NULL,created_by uuid NOT NULL REFERENCES administrators(id),created_at timestamptz NOT NULL DEFAULT now());
