CREATE TABLE IF NOT EXISTS rate_limits (key text PRIMARY KEY, hits integer NOT NULL, reset_at timestamptz NOT NULL);
CREATE INDEX IF NOT EXISTS rate_limits_expiry ON rate_limits(reset_at);
