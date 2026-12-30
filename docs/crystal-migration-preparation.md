# UMCIHCS migration preparation

The current public website is deployed on Netlify. The administrator frontend and API run as separate services on the existing VPS, with PostgreSQL holding operational records. Application documents, draft uploads, resources, author photos and article images are currently stored in PostgreSQL; a database backup is therefore also a backup of these file contents.

For a later move to Crystal Webhosting:

1. Confirm the exact purchased plan, administrative access, hosting region, CPU/RAM/disk, PostgreSQL version, Node.js 22 support, reverse proxy/TLS, backup retention and restoration process. A VPS is a likely fit for the current containerised services, subject to the plan's actual capabilities.
2. Identify what the purchased file-storage product provides: capacity, privacy, backups, access controls and whether an S3-compatible API is available. Hosting disk and backup storage are not automatically application object storage. Decide whether to keep file bytes in PostgreSQL initially or implement and test a separate private storage integration.
3. Inventory the domain's authoritative DNS and preserve existing website, API, mail (MX/SPF/DKIM/DMARC) and other records. Confirm access and ownership without changing DNS during preparation.
4. Restore an encrypted PostgreSQL backup into an isolated destination; verify record counts and representative application documents, resources, photos, financial records and audit history. Keep independent off-site backups and test restoration.
5. Configure application secrets and outbound email/SMS and payment integrations on the destination. Test email verification and resume, application submission, payment callbacks/webhooks, administrative access, publishing, moderation and file downloads with non-production accounts.
6. Plan a short write freeze, take a final backup, restore and verify it, then switch only the intended DNS records. Retain the previous services and a documented rollback route until the new deployment has been observed and verified.

No migration, DNS or storage changes have been made as part of this preparation.

Provider references: https://www.crystalwebhosting.com/vps-hosting and https://www.crystalwebhosting.com/cloud-hosting
