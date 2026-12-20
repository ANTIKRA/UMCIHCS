CREATE TABLE IF NOT EXISTS website_content (
 page_key text NOT NULL,
 field_key text NOT NULL,
 draft_value text NOT NULL,
 published_value text,
 updated_at timestamptz NOT NULL DEFAULT now(),
 published_at timestamptz,
 updated_by uuid REFERENCES administrators(id),
 PRIMARY KEY(page_key, field_key)
);
