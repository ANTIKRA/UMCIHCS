CREATE TABLE IF NOT EXISTS inbound_emails (
 id uuid PRIMARY KEY,
 provider_id text NOT NULL UNIQUE,
 application_id uuid REFERENCES applications(id) ON DELETE SET NULL,
 sender text NOT NULL,
 recipient text NOT NULL,
 subject text NOT NULL,
 body text NOT NULL,
 attachments jsonb NOT NULL DEFAULT '[]'::jsonb,
 received_at timestamptz NOT NULL DEFAULT now(),
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS inbound_emails_application_idx ON inbound_emails(application_id, received_at);
