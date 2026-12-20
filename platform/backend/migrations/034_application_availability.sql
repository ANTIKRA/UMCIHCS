ALTER TABLE system_settings ADD COLUMN IF NOT EXISTS online_applications_enabled boolean NOT NULL DEFAULT true;
ALTER TABLE system_settings ADD COLUMN IF NOT EXISTS admin_applications_enabled boolean NOT NULL DEFAULT true;
ALTER TABLE system_settings ADD COLUMN IF NOT EXISTS application_tracking_enabled boolean NOT NULL DEFAULT true;
