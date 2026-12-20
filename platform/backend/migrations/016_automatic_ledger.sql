ALTER TABLE finance_accounts ALTER COLUMN created_by DROP NOT NULL;
ALTER TABLE finance_journals ALTER COLUMN created_by DROP NOT NULL;
ALTER TABLE finance_journals ADD COLUMN IF NOT EXISTS source_type text;
ALTER TABLE finance_journals ADD COLUMN IF NOT EXISTS source_id uuid;
CREATE UNIQUE INDEX IF NOT EXISTS finance_journal_source_unique ON finance_journals(source_type,source_id) WHERE source_type IS NOT NULL;
INSERT INTO finance_accounts(id,code,name,account_type,created_by) VALUES
 ('11000000-0000-4000-8000-000000000001','SYS-FLW','Flutterwave clearing','asset',NULL),
 ('21000000-0000-4000-8000-000000000001','SYS-AP','Expenses payable','liability',NULL),
 ('31000000-0000-4000-8000-000000000001','SYS-SHARE','Share capital','equity',NULL),
 ('41000000-0000-4000-8000-000000000001','SYS-FEE','Membership application fees','income',NULL),
 ('51000000-0000-4000-8000-000000000001','SYS-EXP','Recorded expenses','expense',NULL)
ON CONFLICT(id) DO NOTHING;
