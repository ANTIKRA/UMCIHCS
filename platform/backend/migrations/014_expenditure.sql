CREATE TABLE IF NOT EXISTS finance_expenditures (
 id uuid PRIMARY KEY,
 description varchar(200) NOT NULL,
 category varchar(100) NOT NULL,
 payee varchar(200) NOT NULL,
 amount bigint NOT NULL CHECK (amount > 0),
 incurred_on date NOT NULL,
 created_by uuid NOT NULL REFERENCES administrators(id),
 created_at timestamptz NOT NULL DEFAULT now()
);
