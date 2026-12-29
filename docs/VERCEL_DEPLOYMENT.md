# Vercel deployment

THANATOS's Next.js frontend deploys on Vercel. The Express API and BullMQ worker must be deployed separately as persistent services.

## Project settings

- Repository: this repository.
- Root Directory: `apps/web`.
- Framework Preset: Next.js.
- Install Command: `npm ci`.
- Build Command: `npm run build`.
- Output Directory: `.next`.
- Node.js: 22.x.

If the project is created at repository root instead of `apps/web`, use:

- Install: `npm ci`
- Build: `npm run build -w @fieldnotes/web`
- Root Directory: repository root

Do not configure Vercel to run the Express API or BullMQ worker.

## Required frontend variables

- `NEXT_PUBLIC_API_URL=https://api.example.com/api/v1`
- `NEXT_PUBLIC_SITE_URL=https://app.example.com`
- `SITE_URL=https://app.example.com`
- `THANATOS_API_INTERNAL_URL=https://api.example.com/api/v1`

Set production and preview values separately. Preview deployments must not use production secrets or production database credentials.

## API and callbacks

Set `WEB_ORIGIN=https://app.example.com` on the API. CORS allows only configured origins. OAuth callbacks must use the deployed API domain and match provider configuration exactly.

The API must use HTTPS and secure cookies. Cross-origin authentication requires the API and frontend origins to be represented by the exact configured values.

## Verification

1. Open `/`.
2. Open `/api/v1/public/articles` through the deployed API.
3. Register and verify an account using real transactional email.
4. Sign in and open `/studio`.
5. Confirm private routes do not appear in public search or robots output.
