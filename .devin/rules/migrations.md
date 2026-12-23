---
description: TypeORM migration rules
trigger: glob
globs: "src/database/migrations/**"
---

- Never edit a migration that has already been run; create a new migration instead
- Generate migrations from entity changes rather than writing them by hand:
  `npm run typeorm -- migration:generate -d src/config/data-source.ts src/database/migrations/<Name>`
- Check status with `npm run migration:show`; apply with `npm run migration:run`; undo with `npm run migration:revert`
- Every migration must have a working `down()` method
- Never use `synchronize: true`
- Migrations run automatically (`migration:run:prod`) when a PR merges into `r2d2`, so they must be safe on existing data
