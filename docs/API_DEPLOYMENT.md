# API deployment

The Express API is a Node.js service. The repository also has a Vercel project configured with the `express` framework and `api/**/*.ts` functions capped at 30 seconds; this is a serverless deployment, not a persistent worker. The BullMQ worker remains a separate, always-on process.

## Docker

Build from the repository root:

```bash
docker build -f apps/api/Dockerfile --target runtime -t thanatos-api .
docker run --env-file .env.production -p 4000:4000 thanatos-api
```

Run migrations before starting a new application release:

```bash
docker build -f apps/api/Dockerfile --target migration -t thanatos-migrate .
docker run --env-file .env.production thanatos-migrate
```

## Start command

For a host that executes the monorepo build:

```bash
npm ci
npm run build -w @fieldnotes/api
npm run start -w @fieldnotes/api
```

Builds generate the Prisma client and compile TypeScript; they do not migrate a database. Apply migrations once as a separate, approved release step before deploying code that depends on a new schema:

```bash
DATABASE_URL="$DATABASE_URL" MIGRATION_DATABASE_URL="$MIGRATION_DATABASE_URL" npm run db:migrate -w @fieldnotes/api
```

The API listens on `API_PORT` and requires a valid PostgreSQL, Redis and encryption configuration.

## Health

- `/live`: process liveness.
- `/ready`: database and Redis readiness.
- `/health`: dependency health.

Load balancers should use `/ready` for traffic eligibility and `/live` for process restart decisions.
