ALTER TABLE website_comments ADD COLUMN IF NOT EXISTS parent_id uuid REFERENCES website_comments(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS website_comments_parent_idx ON website_comments(parent_id);
