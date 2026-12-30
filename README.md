# Fambord - Backend

A NestJS REST API backed by PostgreSQL that powers the Fambord webapp.

## Stack

- [NestJS](https://github.com/nestjs/nest) - REST API framework
- [TypeORM](https://github.com/typeorm/typeorm) - Object-relational mapping and migrations
- [PostgreSQL](https://www.postgresql.org) - Database
- [Passport](https://www.passportjs.org) + JWT - Authentication
- [Swagger / OpenAPI](https://docs.nestjs.com/openapi/introduction) - API documentation
- [Vitest](https://vitest.dev) - Unit and e2e tests

## Prerequisites

- Node.js 24 LTS (>=24.15, see `.nvmrc`)
- PostgreSQL 16

## Database Setup

Create a local database using either option below. Then put the credentials in `.env` (see [Installation](#installation)).

### Option A: Postgres.app (macOS)

1. Install [Postgres.app](https://postgresapp.com) and start the server.
2. Create the database:

   ```bash
   createdb fambord
   ```

3. In `.env`, set `DB_USERNAME` to your macOS username and leave `DB_PASSWORD` empty.

### Option B: Docker

Requires [Docker Engine](https://docs.docker.com/engine/install/) with the Compose plugin. `docker-compose.yml` runs Postgres 16 on port `5432` and keeps its data in the `pgdata` volume.

```bash
docker compose up -d
```

In `.env`, set `DB_USERNAME=fambord`, `DB_PASSWORD=fambord`, and `DB_NAME=fambord`.

| Command | Description |
| --- | --- |
| `docker compose ps` | Show status and health |
| `docker compose logs -f db` | Follow the Postgres logs |
| `docker compose stop` | Stop the database and keep its data |
| `docker compose down` | Remove the container and keep the data volume |
| `docker compose down -v` | Remove the container and delete all data |
| `docker compose exec db psql -U fambord -d fambord` | Open a SQL shell |

## Installation

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create your env file and fill in the values:

   ```bash
   cp .env.example .env
   ```

   | Variable | Description |
   | --- | --- |
   | `NODE_ENV` | `development` locally. `production` on r2d2, where it also enables `migrationsRun` |
   | `PORT` | API port (default `3000`) |
   | `DB_HOST` / `DB_PORT` | Postgres host and port (default `localhost` / `5432`) |
   | `DB_USERNAME` / `DB_PASSWORD` | Postgres credentials |
   | `DB_NAME` | Database name |
   | `DB_LOGGING` | Optional. `true` logs SQL from the TypeORM CLI |
   | `JWT_SECRET` | Secret used to sign JWTs. Use a long random value |
   | `JWT_EXPIRATION` | Token lifetime, e.g. `8h` |
   | `ALLOWANCE_POINTS_PER_DOLLAR` | Points-to-dollars conversion rate for allowance payouts |

3. Run the migrations to create the schema:

   ```bash
   npm run migration:run
   ```

## Local Development

```bash
npm run start:dev
```

- API: `http://localhost:3000/v1`
- Health check: `http://localhost:3000/v1/health`
- Swagger UI: `http://localhost:3000/v1/swagger`

Code quality:

```bash
npm run format   # Prettier
npm run lint     # ESLint, applies fixes in place
```

## Migrations

The schema is managed only through TypeORM migrations; `synchronize` is always off. Migrations live in `src/database/migrations/`, and the CLI uses `src/config/data-source.ts`.

| Command | Description |
| --- | --- |
| `npm run migration:run` | Apply pending migrations |
| `npm run migration:show` | List migrations and whether each has been applied |
| `npm run migration:revert` | Undo the most recent migration |
| `npm run schema:log` | Show the SQL needed to make the database match the entities (i.e., drift) |

After changing an entity, generate a migration:

```bash
npm run typeorm -- migration:generate -d src/config/data-source.ts src/database/migrations/AddSomethingToTable
```

Review the generated file, then run `npm run migration:run`.

Rules:

- Never edit a migration that has already been applied anywhere. Create a new one instead.
- Every migration needs a working `down()`.
- Migrations run automatically when you deploy to r2d2, so they must be safe on existing data.

## Testing

```bash
npm run test       # unit tests (*.spec.ts in src/)
npm run test:e2e   # e2e tests (test/), uses the database configured in .env
npm run test:cov   # unit tests with coverage
```

## Project Structure

```
src/
├── config/       # TypeORM data source and config
├── database/     # Database module and migrations
├── modules/      # Feature modules (module, controller, service, dto/, entities/)
│   └── example/  # Reference module; use it as a template (not registered)
├── app.module.ts
└── main.ts       # Bootstrap: versioning, validation, CORS, Swagger
test/             # e2e tests
```

## Branching & CI

- Feature branches → `development` → `r2d2`
- CI (`.github/workflows/ci.yml`) runs on pushes to `development` and on PRs to `r2d2`. It runs lint, build, unit tests and e2e tests against a Postgres 16 service container.

## Deploy (r2d2)

Merging into `r2d2` triggers `.github/workflows/deploy-r2d2.yml` on the self-hosted runner (GitHub environment `r2d2`):

1. Writes `.env` from the environment secrets, with `NODE_ENV=production`
2. Runs `npm ci` and `npm run build`
3. Runs `npm run migration:run:prod` against the production database
4. Rsyncs `dist/` to `~/apps/fambord-api/dist/` and copies `package.json`, `package-lock.json` and `.env`
5. Runs `npm ci --omit=dev` in the app directory
6. Restarts the API with `pm2 restart fambord-api`, or starts it if it isn't running

### Required secrets (environment `r2d2`)

`PORT`, `DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD`, `DB_NAME`, `JWT_SECRET`, `JWT_EXPIRATION`, `ALLOWANCE_POINTS_PER_DOLLAR`

Adding a new env var? Add it in three places: `.env.example`, the `Create .env` step in `deploy-r2d2.yml`, and the `r2d2` environment secrets.

### One-time server setup

> Starting point based on the deploy workflow. Verify it against the actual r2d2 configuration.

1. Register a [self-hosted GitHub Actions runner](https://docs.github.com/en/actions/hosting-your-own-runners) for this repo on r2d2, and install it as a service.
2. Install Node.js 24 LTS, `rsync`, and pm2:

   ```bash
   npm install -g pm2
   pm2 startup   # follow the printed instructions so pm2 starts on boot
   ```

3. Create the production database and user in Postgres, and set the matching `DB_*` secrets.
4. After the first deploy, run `pm2 save` to keep the process list across reboots.

### Operations

```bash
pm2 status
pm2 logs fambord-api
pm2 restart fambord-api
```

To roll back, revert the commit on `r2d2` and push. That triggers a fresh deploy. If a migration has to be undone, run `npm run migration:revert` from a checkout with the production `.env` before redeploying.

## AI Agents

Project rules for AI coding agents are in `AGENTS.md`, and reusable skills and scoped rules are in `.devin/`.
