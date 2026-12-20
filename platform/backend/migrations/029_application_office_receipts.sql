CREATE TABLE IF NOT EXISTS application_office_receipts (
 id uuid PRIMARY KEY,
 application_id uuid NOT NULL REFERENCES applications(id),
 reference text NOT NULL,
 amount bigint NOT NULL CHECK(amount>0),
 method text NOT NULL CHECK(method IN ('bank_transfer','mobile_money')),
 received_on date NOT NULL,
 recorded_by uuid NOT NULL REFERENCES administrators(id),
 status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','verified','rejected')),
 verified_by uuid REFERENCES administrators(id),
 verified_at timestamptz,
 receiving_account_id uuid REFERENCES finance_accounts(id),
 rejection_reason text,
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS application_office_receipts_reference_idx ON application_office_receipts(lower(reference));
CREATE UNIQUE INDEX IF NOT EXISTS application_office_receipts_pending_idx ON application_office_receipts(application_id) WHERE status='pending';
