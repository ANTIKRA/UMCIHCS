CREATE TABLE IF NOT EXISTS application_information_requests (
 id uuid PRIMARY KEY,
 application_id uuid NOT NULL REFERENCES applications(id),
 token_hash text NOT NULL UNIQUE,
 request_text text NOT NULL,
 requested_by uuid NOT NULL REFERENCES administrators(id),
 expires_at timestamptz NOT NULL,
 used_at timestamptz,
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS application_information_requests_application_idx ON application_information_requests(application_id);
