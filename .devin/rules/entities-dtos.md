---
description: Entity and DTO conventions
trigger: glob
globs: "src/modules/**/{entities,dto}/**"
---

- Entities: `@PrimaryGeneratedColumn('uuid')`, plus `@CreateDateColumn()` and `@UpdateDateColumn()`
- After changing an entity, generate a migration (see migrations rule); never rely on synchronize
- Request DTOs: `class-validator` decorators and `@ApiProperty()` on every field
- Response DTOs: an `@Exclude()` class with `@Expose()` and `@ApiProperty()` on every field; flatten relations with `@Transform` (e.g. `userFirstName` from `user.profile.firstName`). Return them as `{ count, data }` from a controller method using `ClassSerializerInterceptor`, and `select` only the columns they expose (see `allowance/dto/allowance-ledger.dto.ts`)
- Update DTOs: `extends PartialType(CreateDto)`
- Never expose sensitive fields (e.g., password hashes) in response shapes
- If a DTO or response shape changes, the webapp types in `../webapp/src/features/*/types.ts` need the same change
