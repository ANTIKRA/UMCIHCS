CREATE TABLE IF NOT EXISTS admin_invitations (
 id uuid PRIMARY KEY,
 email varchar(254) NOT NULL,
 name varchar(120) NOT NULL,
 phone varchar(40) NOT NULL,
 roles text[] NOT NULL,
 token_hash text NOT NULL UNIQUE,
 invited_by uuid NOT NULL REFERENCES administrators(id),
 expires_at timestamptz NOT NULL,
 accepted_at timestamptz,
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS admin_invitations_pending_email ON admin_invitations(lower(email)) WHERE accepted_at IS NULL;
