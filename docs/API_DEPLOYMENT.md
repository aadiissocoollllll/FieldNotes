# API deployment

The Express API is a persistent Node.js service. It is not a Vercel serverless function.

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
npm run db:generate -w @fieldnotes/api
npm run build -w @fieldnotes/api
npm run start -w @fieldnotes/api
```

The API listens on `API_PORT` and requires a valid PostgreSQL, Redis and encryption configuration.

## Health

- `/live`: process liveness.
- `/ready`: database and Redis readiness.
- `/health`: dependency health.

Load balancers should use `/ready` for traffic eligibility and `/live` for process restart decisions.
