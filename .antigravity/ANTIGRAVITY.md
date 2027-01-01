# THANATOS — agent rules

## Repo layout
- Monorepo. Next.js app lives at `apps/web`.
- Run all commands from repo root unless told otherwise.
- Package manager: npm.

## Build
- Build web: `cd apps/web && npm run build`
- Type check: `cd apps/web && npx tsc --noEmit`
- Dev server: `cd apps/web && npm run dev`
- Lint (if configured): `cd apps/web && npm run lint`

## Rules
- Never run `npm install` unless `package.json` or `package-lock.json` changed.
- Never delete files under `apps/web/src/app/` without being asked.
- Never rename routes.
- Never touch `apps/web/src/lib/api.ts`, `lib/auth.ts`, `lib/media.ts`, `lib/server-config.ts`, `lib/e2e.ts`, or anything under `apps/web/src/app/api/**`.
- CSS changes are **appended** to `apps/web/src/app/styles.css` at the bottom — never rename or delete existing rules.
- Never invent API endpoints. If an endpoint does not exist, grep `apps/web/src/app/api` and `apps/web/src/lib/api.ts` before wiring it.
- Never fabricate legal text, emails, addresses, jurisdictions, certifications or peer-review claims. Write `pending operator confirmation` verbatim where operator details are unknown.
- When a build fails, read the full error output before retrying. Do not retry blindly.
- Before finishing any task, run `cd apps/web && npx tsc --noEmit` and fix type errors you introduced.