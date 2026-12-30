CREATE TABLE IF NOT EXISTS application_email_challenges (email text PRIMARY KEY,code_hash text NOT NULL,expires_at timestamptz NOT NULL,attempts integer NOT NULL DEFAULT 0,created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS application_email_sessions (token_hash text PRIMARY KEY,email text NOT NULL,expires_at timestamptz NOT NULL,created_at timestamptz NOT NULL DEFAULT now());
ALTER TABLE application_drafts ADD COLUMN IF NOT EXISTS progress jsonb NOT NULL DEFAULT '{}'::jsonb;
ALTER TABLE application_drafts ADD COLUMN IF NOT EXISTS current_step integer NOT NULL DEFAULT 1;
CREATE TABLE IF NOT EXISTS application_draft_documents (draft_hash text NOT NULL REFERENCES application_drafts(token_hash) ON DELETE CASCADE,field_name text NOT NULL,name text NOT NULL,content_type text NOT NULL,content bytea NOT NULL,updated_at timestamptz NOT NULL DEFAULT now(),PRIMARY KEY(draft_hash,field_name));
