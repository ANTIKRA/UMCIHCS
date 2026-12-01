# Membership overview update

- Public CTAs now point to `/membership`; Submit Application on the overview points to `/membership/apply`.
- All requested sections implemented. Category wording and supplied content retained, including the apparent typo `and d not guarantee outcomes` pending approval to correct.
- Add images and documents as specified in the README files in `public/images/membership` and `public/documents`, then rebuild. Asset presence is checked server-side at render/build time.
- Existing application form, API, database and admin portal unchanged. The existing form is not yet redesigned as a brief submission form; existing payment integration and privacy notice require separate review before production use.
- No payment handling has been implemented by this update.
