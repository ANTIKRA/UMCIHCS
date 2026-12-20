ALTER TABLE administrators ADD COLUMN IF NOT EXISTS roles text[];
UPDATE administrators SET roles=ARRAY[role] WHERE roles IS NULL;
ALTER TABLE administrators ALTER COLUMN roles SET NOT NULL;
ALTER TABLE administrators DROP CONSTRAINT IF EXISTS administrators_roles_valid;
ALTER TABLE administrators ADD CONSTRAINT administrators_roles_valid CHECK (cardinality(roles)>0 AND roles <@ ARRAY['super_admin','membership_admin','financial_admin','content_admin','reviewer','viewer']::text[]);
CREATE OR REPLACE FUNCTION admin_roles_default() RETURNS trigger AS $$ BEGIN IF NEW.roles IS NULL THEN NEW.roles := ARRAY[NEW.role]; END IF; RETURN NEW; END $$ LANGUAGE plpgsql;
DROP TRIGGER IF EXISTS admin_roles_default_trigger ON administrators;
CREATE TRIGGER admin_roles_default_trigger BEFORE INSERT ON administrators FOR EACH ROW EXECUTE FUNCTION admin_roles_default();
