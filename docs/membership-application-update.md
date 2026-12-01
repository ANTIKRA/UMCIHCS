# Membership application update

## Apply to the existing membership-overview release
Extract the changes archive at the project root, keeping your existing `.env` and photographs. No new npm packages are required. Run `npm test`, `npx tsc --noEmit` and `npm run dev`.

Routes: `/membership`, `/membership/apply`, `/membership/track`, `/membership/pay` (requires a signed payment token).

## Configuration
Add the following to your local `.env.local` and corresponding private production environment settings:

- `MEMBERSHIP_PUBLIC_URL`: canonical HTTPS website origin (localhost for development).
- `MEMBERSHIP_PAYMENT_LINK_SECRET`: independently generated random secret of at least 32 characters. Generate with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`.
- `MEMBERSHIP_FEE_UGX`: confirmed membership fee, excluding shares; set to 0 ONLY if there is no separate fee. For now this is a common fee across categories. Submission refuses to calculate an amount if the fee is unspecified.
- `FLW_SECRET_KEY`: Flutterwave v3 server secret; begin with test credentials. Never use a NEXT_PUBLIC prefix or commit this key.
- Existing Netlify storage and Resend settings must be configured. Email links last seven days; tracking can issue a new link.

Payment total = confirmed fee + number of shares × UGX 20,000. Hosted checkout initiation and callback verification use the Flutterwave v3 API. Confirmation checks status, amount, currency and reference. Tracking also checks the provider for an outstanding transaction. Webhooks, checkout-link expiry/recreation, reconciliation jobs, retry/duplicate-charge handling under concurrency, and production rate limiting are not yet implemented. Do not enable live payments before testing these cases and confirming eligibility, fees, terms, and the gateway account. No gateway surcharge has been assumed. Applicant email is attempted after storage; a delivery failure is shown on-screen. No automatic decision emails or authenticated applicant onboarding/member-details portal are included yet. Approved applications retain the existing admin member creation behavior and display a contact link. Existing pending records retain their original status.

The three mandatory document slots follow the asterisks in the screenshot; other slots are optional pending clarification of applicability. File type is checked by MIME declaration, not content scanning. Individual attachments max 2 MB, aggregate 4 MB, chosen to fit the existing serverless upload arrangement; verify deployed limits and consider direct private object-storage uploads for larger scans. Add malware scanning, retention and upload abuse controls before production. District/city is free text rather than an authoritative district list; country code selection includes common countries only. New application identifiers use random UUID-derived strings instead of sequential IDs for harder enumeration. Public tracking exposes limited status information, not documents or private notes; protect the endpoint with production rate limiting and consider email verification for older IDs. Business membership is a classification distinct from the legacy applicant-type field; new brief submissions record the named individual as applicant.

Add actual `.jpeg` files to `public/images/membership/` using the README names. Add the three approved PDF documents to `public/documents/`. Missing documents still need to be supplied before launch. Test on desktop/mobile browsers and with actual Netlify, Resend and Flutterwave test credentials. Existing tests and brief validation tests do not constitute end-to-end testing.
