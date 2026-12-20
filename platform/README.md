# UMCIHCS application platform

The public website is at the repository root. `frontend` contains the newer website and administrator application, and `backend` contains the NestJS API and PostgreSQL migrations. They are kept together here so deployments can be built from this repository.

Install dependencies separately with `npm ci` in each directory. The frontend needs `BACKEND_URL` at build and runtime to forward `/api` requests to the API. Configure server secrets in the deployment environment, never in the repository; `backend/.env.example` lists the available settings.

Back up PostgreSQL and rehearse migrations on a restored copy before updating the live services. Migrations are run by the backend container at startup. Configure cash accounts and classify cash journal lines in General Ledger before producing a cash-flow statement. Bank reconciliation compares manually entered bank statement credits to Flutterwave disbursement references; those entries must be verified against the bank statement.
