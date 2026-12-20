ALTER TABLE administrators ADD COLUMN IF NOT EXISTS mfa_secret text;
ALTER TABLE administrators ADD COLUMN IF NOT EXISTS mfa_last_counter bigint NOT NULL DEFAULT -1;
CREATE TABLE IF NOT EXISTS mfa_setups (administrator_id uuid PRIMARY KEY REFERENCES administrators(id) ON DELETE CASCADE, encrypted_secret text NOT NULL, expires_at timestamptz NOT NULL);
CREATE TABLE IF NOT EXISTS mfa_recovery_codes (administrator_id uuid NOT NULL REFERENCES administrators(id) ON DELETE CASCADE, code_hash text NOT NULL, PRIMARY KEY (administrator_id, code_hash));
