ALTER TABLE finance_expenditures ADD COLUMN IF NOT EXISTS payment_method varchar(40);
ALTER TABLE finance_expenditures ADD COLUMN IF NOT EXISTS paying_account_id uuid REFERENCES finance_accounts(id);
ALTER TABLE finance_expenditures ADD COLUMN IF NOT EXISTS payment_reference varchar(160);
ALTER TABLE finance_expenditures ADD COLUMN IF NOT EXISTS reversed_at timestamptz;
ALTER TABLE finance_expenditures ADD COLUMN IF NOT EXISTS reversal_reason varchar(200);
CREATE TABLE IF NOT EXISTS finance_expenditure_documents (
 id uuid PRIMARY KEY, expenditure_id uuid NOT NULL REFERENCES finance_expenditures(id), filename text NOT NULL, content_type text NOT NULL, size integer NOT NULL, content bytea NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
);
