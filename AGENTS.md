# Fambord Backend

## Stack
- NestJS REST API, TypeORM, PostgreSQL
- JWT auth with Passport
- Swagger/OpenAPI on all endpoints
- URI versioning, default version 1 (`/v1/...`); global `ValidationPipe`

## Code Style
- Single quotes, semicolons, 2-space indent, trailing commas, max line width 80 (`npm run format` runs Prettier)
- kebab-case file names (e.g., `task-assignments.service.ts`)
- PascalCase classes, camelCase methods/variables
- Imports: `src/...` paths across modules, `./` within a module; follow neighboring files
- TypeScript is not strict (`strictNullChecks` and `noImplicitAny` off), but avoid `any` in new code
- Constructor injection; repositories via `@InjectRepository()`
- Thin controllers, business logic in services
- Use NestJS built-in exceptions (`NotFoundException`, `ConflictException`, etc.)
- Prefer `find()` with options over raw queries
- Change `UserProfile.pointTotal` or `piggyBankCents` only inside a transaction that first loads the profile with `lock: { mode: 'pessimistic_write' }`, filtered by the `userId` column (no relation joins; Postgres rejects `FOR UPDATE` on outer joins). See `PointsService.awardPoints` and `AllowanceService`. The webapp's bulk approve sends approvals in parallel
- Point columns (`pointTotal`, `pointsAwarded`, `bonusValue`, `pointsPossible`) are integers; never write fractional points

## Structure
- Modules in `src/modules/[name]/`: `[name].module.ts`, `.controller.ts`, `.service.ts`, `dto/`, `entities/`
- `src/modules/example/` is an unregistered reference module; use it as a template
- Data source: `src/config/data-source.ts`; migrations: `src/database/migrations/`
- Auth: `src/modules/auth/jwt.strategy.ts`, `guards/roles.guard.ts`, `decorators/roles.decorator.ts` (`@Roles(...)`)
- User groups: admin, parent, kid, guest (`UserGroup` enum in `src/modules/users/entities/user.entity.ts`)
- Auth guards are not applied to any endpoint yet. Don't invent a guard pattern; ask before adding auth to endpoints
- Tests: Vitest with globals (`describe`, `it`, `vi`), `*.spec.ts` unit tests in `src/` (mock repositories), `*.e2e-spec.ts` in `test/`; `vitest.config.mts` defines the `unit` and `e2e` projects

## Local Development
- Node 24 LTS (>=24.15, see `.nvmrc`); CI and r2d2 use the same version
- Copy `.env.example` to `.env`; needs a local Postgres
- `npm run start:dev` serves on `http://localhost:3000`; Swagger UI at `/v1/swagger`
- New env vars: add them to `.env.example` and to the `.env` step in `.github/workflows/deploy-r2d2.yml` (as repo secrets)

## Verification
Run these before you finish a task. They match CI:
```bash
npm run lint       # runs with --fix, so it can modify files
npm run format:check   # fix with: npm run format
npm run build
npm run test
npm run test:e2e   # needs Postgres and DB_*/JWT_* env vars
```
- Vitest compiles tests with SWC (`unplugin-swc`) so decorator metadata works
- The app's TypeORM config only globs compiled `.js` entities and relies on `autoLoadEntities`, so register every entity with `TypeOrmModule.forFeature`

## Dependencies
- Move all `@nestjs/*` packages to the same major together
- Install with a 7-day release cooldown, e.g. `npm install --before=<date 7 days ago>`
- Keep `@types/node` on the runtime's major (24), not the latest
- TypeScript stays on 6.0.x until typescript-eslint and `@nestjs/cli` support 7; `ts-loader` stays on 9.x for the same reason
- Do not reformat `src/database/migrations/` (excluded in `.prettierignore`)

## Formatting and Pre-commit Hook
- Prettier rules live in `.prettierrc` (single quotes); `.prettierignore` lists excluded paths. Do not override them per file
- `.vscode/settings.json` formats on save with Prettier and fixes ESLint issues
- Husky runs `.husky/pre-commit` on every commit: lint-staged (ESLint fix + Prettier on staged files, see `.lintstagedrc.json`), then `npm run typecheck` and `npm run test`
- Never bypass the hook with `--no-verify`; fix the failure instead
- e2e tests are not in the hook (they need Postgres); CI runs them

## Git Workflow
- Feature branches → `development` → `r2d2` (test server deploy)
- CI runs on `development` pushes and `r2d2` PRs
- A merge into `r2d2` deploys and runs `migration:run:prod` automatically

## Skills
- `/new-module` — scaffold a new NestJS module
- `/optimize-codebase` — audit code quality, security, performance

## Do NOT
- Add comments or documentation unless asked
- Modify migrations that have already been run
- Use `synchronize: true` in TypeORM config
- Hardcode secrets or configuration values
- Expose passwords or sensitive data in responses
- Delete or weaken existing tests
