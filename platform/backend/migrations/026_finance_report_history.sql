CREATE TABLE IF NOT EXISTS finance_report_history (
 id uuid PRIMARY KEY,
 report_type text NOT NULL,
 period_from date NOT NULL,
 period_to date NOT NULL,
 generated_by uuid NOT NULL REFERENCES administrators(id),
 snapshot jsonb NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS finance_report_history_created_idx ON finance_report_history(created_at DESC);
