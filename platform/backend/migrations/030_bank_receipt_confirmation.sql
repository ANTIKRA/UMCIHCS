CREATE TABLE IF NOT EXISTS bank_receipt_confirmations (
 receipt_id uuid PRIMARY KEY REFERENCES application_office_receipts(id),
 token_hash text NOT NULL UNIQUE,
 expires_at timestamptz NOT NULL,
 used_at timestamptz,
 created_at timestamptz NOT NULL DEFAULT now()
);
INSERT INTO finance_accounts(id,code,name,account_type,created_by) VALUES
 ('11000000-0000-4000-8000-000000000002','SYS-BANK','Bank deposits clearing','asset',NULL)
ON CONFLICT DO NOTHING;
