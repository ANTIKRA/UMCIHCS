CREATE TABLE IF NOT EXISTS finance_accounts (
 id uuid PRIMARY KEY,
 code varchar(30) NOT NULL UNIQUE,
 name varchar(150) NOT NULL,
 account_type varchar(20) NOT NULL CHECK (account_type IN ('asset','liability','equity','income','expense')),
 created_by uuid NOT NULL REFERENCES administrators(id),
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS finance_journals (
 id uuid PRIMARY KEY,
 entry_date date NOT NULL,
 description varchar(300) NOT NULL,
 created_by uuid NOT NULL REFERENCES administrators(id),
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS finance_journal_lines (
 id uuid PRIMARY KEY,
 journal_id uuid NOT NULL REFERENCES finance_journals(id),
 account_id uuid NOT NULL REFERENCES finance_accounts(id),
 debit bigint NOT NULL DEFAULT 0 CHECK (debit >= 0),
 credit bigint NOT NULL DEFAULT 0 CHECK (credit >= 0),
 CHECK ((debit > 0 AND credit = 0) OR (credit > 0 AND debit = 0))
);
CREATE INDEX IF NOT EXISTS finance_journal_lines_account_idx ON finance_journal_lines(account_id);
