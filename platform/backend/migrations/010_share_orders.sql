CREATE TABLE IF NOT EXISTS share_orders (
 id uuid PRIMARY KEY,
 member_id uuid NOT NULL REFERENCES members(id),
 quantity integer NOT NULL CHECK (quantity > 0 AND quantity <= 100000),
 unit_price integer NOT NULL CHECK (unit_price > 0),
 amount bigint NOT NULL CHECK (amount > 0),
 status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','cancelled')),
 created_by uuid NOT NULL REFERENCES administrators(id),
 created_at timestamptz NOT NULL DEFAULT now(),
 cancelled_at timestamptz
);
CREATE INDEX IF NOT EXISTS share_orders_member_idx ON share_orders(member_id, created_at DESC);
CREATE TABLE IF NOT EXISTS system_settings (
 id integer PRIMARY KEY CHECK (id=1),
 application_intake_open boolean NOT NULL DEFAULT true,
 max_shares_per_order integer NOT NULL DEFAULT 100000 CHECK(max_shares_per_order BETWEEN 1 AND 100000),
 updated_at timestamptz NOT NULL DEFAULT now()
);
INSERT INTO system_settings(id) VALUES(1) ON CONFLICT(id) DO NOTHING;
