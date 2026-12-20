ALTER TABLE enquiries ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'new';
CREATE TABLE IF NOT EXISTS enquiry_replies (
 id uuid PRIMARY KEY, enquiry_id uuid NOT NULL REFERENCES enquiries(id),
 author_id uuid NOT NULL REFERENCES administrators(id), body text NOT NULL,
 notification_id text NOT NULL REFERENCES notification_outbox(id), created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE finance_income_records ADD COLUMN IF NOT EXISTS reversed_at timestamptz;
ALTER TABLE finance_income_records ADD COLUMN IF NOT EXISTS reversal_journal_id uuid REFERENCES finance_journals(id);
