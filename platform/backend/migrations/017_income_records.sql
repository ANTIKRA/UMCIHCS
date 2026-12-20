CREATE TABLE IF NOT EXISTS finance_income_records (
 id uuid PRIMARY KEY,
 source varchar(100) NOT NULL,
 payer varchar(200) NOT NULL,
 description varchar(300) NOT NULL,
 amount bigint NOT NULL CHECK(amount>0),
 received_on date NOT NULL,
 receiving_account_id uuid NOT NULL REFERENCES finance_accounts(id),
 created_by uuid NOT NULL REFERENCES administrators(id),
 created_at timestamptz NOT NULL DEFAULT now()
);
INSERT INTO finance_accounts(id,code,name,account_type,created_by) VALUES
 ('41000000-0000-4000-8000-000000000002','SYS-OTHER','Other recorded income','income',NULL)
ON CONFLICT(id) DO NOTHING;
