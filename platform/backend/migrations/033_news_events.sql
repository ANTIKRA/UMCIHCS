CREATE TABLE IF NOT EXISTS website_news_events (
 id uuid PRIMARY KEY, title varchar(180) NOT NULL, kind varchar(10) NOT NULL CHECK(kind IN ('news','event')), description text NOT NULL, event_date date, published boolean NOT NULL DEFAULT false, created_by uuid NOT NULL REFERENCES administrators(id), created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
