# UMCIHCS website

The public website for the Uganda Medical Cannabis and Industrial Hemp Cooperative Society.

## Development

Use Node.js 22 or later.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. Run `npm test` and `npm run build` to validate changes.

## Application services

Membership applications, tracking and resources use the cooperative API. Contact enquiries are submitted to the API with a separate hosted-form fallback. The administrator link opens the VPS dashboard.

Set `NEXT_PUBLIC_API_ORIGIN` to override the API origin and `NEXT_PUBLIC_ENQUIRY_API_URL` to override the enquiry endpoint. Online payment is hidden unless `NEXT_PUBLIC_PAYMENTS_ENABLED` is set to `true` before building. Enable it only after the payment provider is configured and tested.

## Content

Site identity and navigation are in `src/config/site.ts`. Page content is in `src/content/`, and reusable components are in `src/presentation/components/`.
