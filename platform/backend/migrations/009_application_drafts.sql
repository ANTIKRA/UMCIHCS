CREATE TABLE IF NOT EXISTS application_drafts (
 token_hash text PRIMARY KEY,
 applicant_name text NOT NULL DEFAULT '',
 applicant_type text NOT NULL DEFAULT '',
 email text NOT NULL DEFAULT '',
 phone text NOT NULL DEFAULT '',
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now(),
 completed_at timestamptz
);
CREATE INDEX IF NOT EXISTS application_drafts_incomplete_idx ON application_drafts(updated_at DESC) WHERE completed_at IS NULL;
