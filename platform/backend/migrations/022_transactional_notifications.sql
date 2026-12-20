CREATE TABLE IF NOT EXISTS notification_outbox (
 id text PRIMARY KEY, recipient text NOT NULL, subject text NOT NULL, body text NOT NULL, action_label text, action_url text,
 depends_on text REFERENCES notification_outbox(id), attempts integer NOT NULL DEFAULT 0, next_attempt_at timestamptz NOT NULL DEFAULT now(),
 accepted_at timestamptz, provider_id text, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS notification_outbox_pending ON notification_outbox(next_attempt_at) WHERE accepted_at IS NULL;
CREATE TABLE IF NOT EXISTS admin_email_challenges (
 administrator_id uuid PRIMARY KEY REFERENCES administrators(id) ON DELETE CASCADE,
 code_hash text NOT NULL, expires_at timestamptz NOT NULL, sent_at timestamptz NOT NULL DEFAULT now(), attempts integer NOT NULL DEFAULT 0
);
ALTER TABLE payment_attempts ADD COLUMN IF NOT EXISTS processing_fee integer NOT NULL DEFAULT 0;
ALTER TABLE payment_attempts ADD COLUMN IF NOT EXISTS acknowledged_at timestamptz;
INSERT INTO finance_accounts(id,code,name,account_type,created_by) VALUES ('21000000-0000-4000-8000-000000000002','SYS-FLW-FEE','Payment processing fees pending settlement','liability',NULL) ON CONFLICT(id) DO NOTHING;
ALTER TABLE system_settings ADD COLUMN IF NOT EXISTS ordinary_membership_fee integer NOT NULL DEFAULT 500000 CHECK (ordinary_membership_fee BETWEEN 0 AND 10000000);
ALTER TABLE system_settings ADD COLUMN IF NOT EXISTS business_membership_fee integer NOT NULL DEFAULT 500000 CHECK (business_membership_fee BETWEEN 0 AND 10000000);
