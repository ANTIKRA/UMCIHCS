ALTER TABLE resources ADD COLUMN IF NOT EXISTS thumbnail bytea;
ALTER TABLE resources ADD COLUMN IF NOT EXISTS thumbnail_type text;
