CREATE TABLE IF NOT EXISTS member_archives (
 member_id uuid PRIMARY KEY REFERENCES members(id) ON DELETE CASCADE,
 archive bytea NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE inbound_emails ADD COLUMN IF NOT EXISTS enquiry_id uuid REFERENCES enquiries(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS inbound_emails_enquiry_idx ON inbound_emails(enquiry_id,received_at);
