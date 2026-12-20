ALTER TABLE share_orders DROP CONSTRAINT IF EXISTS share_orders_status_check;
ALTER TABLE share_orders ADD CONSTRAINT share_orders_status_check CHECK (status IN ('pending','cancelled','paid'));
ALTER TABLE share_orders ADD COLUMN IF NOT EXISTS paid_at timestamptz;
CREATE TABLE IF NOT EXISTS share_payment_attempts (
 id uuid PRIMARY KEY,
 order_id uuid NOT NULL REFERENCES share_orders(id),
 tx_ref text NOT NULL UNIQUE,
 amount bigint NOT NULL CHECK(amount > 0),
 currency text NOT NULL DEFAULT 'UGX',
 status text NOT NULL DEFAULT 'creating' CHECK(status IN ('creating','pending','failed','paid')),
 checkout_url text,
 transaction_id text UNIQUE,
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS share_payment_attempts_active ON share_payment_attempts(order_id) WHERE status IN ('creating','pending');
