CREATE TABLE IF NOT EXISTS member_print_requests (
 id uuid PRIMARY KEY,
 member_id uuid NOT NULL REFERENCES members(id),
 requested_by uuid NOT NULL REFERENCES administrators(id),
 assigned_to uuid NOT NULL REFERENCES administrators(id),
 status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','completed')),
 created_at timestamptz NOT NULL DEFAULT now(),
 completed_at timestamptz
);
CREATE UNIQUE INDEX IF NOT EXISTS member_print_requests_pending_unique ON member_print_requests(member_id) WHERE status='pending';
CREATE TABLE IF NOT EXISTS member_events (
 id uuid PRIMARY KEY,
 member_id uuid NOT NULL REFERENCES members(id) ON DELETE CASCADE,
 event_type text NOT NULL,
 description text NOT NULL,
 actor_name text NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS member_notes (
 id uuid PRIMARY KEY,
 member_id uuid NOT NULL REFERENCES members(id) ON DELETE CASCADE,
 body text NOT NULL,
 author_name text NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now()
);
