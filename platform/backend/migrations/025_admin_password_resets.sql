CREATE TABLE IF NOT EXISTS admin_password_resets (
 administrator_id uuid PRIMARY KEY REFERENCES administrators(id) ON DELETE CASCADE,
 token_hash text NOT NULL UNIQUE,
 expires_at timestamptz NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now()
);
