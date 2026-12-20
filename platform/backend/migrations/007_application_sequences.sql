CREATE TABLE IF NOT EXISTS application_sequences (
  application_date date NOT NULL,
  application_mode text NOT NULL CHECK (application_mode IN ('self', 'admin')),
  last_number integer NOT NULL CHECK (last_number > 0),
  PRIMARY KEY (application_date, application_mode)
);

ALTER TABLE applications ADD COLUMN IF NOT EXISTS application_mode text NOT NULL DEFAULT 'self' CHECK (application_mode IN ('self', 'admin'));

ALTER TABLE administrators DROP CONSTRAINT IF EXISTS administrators_role_check;
ALTER TABLE administrators ADD CONSTRAINT administrators_role_check CHECK (role IN ('super_admin','membership_admin','financial_admin','content_admin','reviewer','viewer'));
