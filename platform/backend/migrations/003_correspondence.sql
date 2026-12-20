ALTER TABLE enquiries ADD COLUMN IF NOT EXISTS location text NOT NULL DEFAULT '';
ALTER TABLE enquiries ADD COLUMN IF NOT EXISTS profile text NOT NULL DEFAULT '';
ALTER TABLE enquiries ADD COLUMN IF NOT EXISTS interest text NOT NULL DEFAULT '';
CREATE TABLE IF NOT EXISTS messages (id uuid PRIMARY KEY, application_id uuid REFERENCES applications(id), member_id uuid REFERENCES members(id), author_name text NOT NULL, author_email text NOT NULL, recipient_email text NOT NULL, body text NOT NULL, provider_id text NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), CHECK ((application_id IS NULL) <> (member_id IS NULL)));
