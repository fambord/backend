---
name: new-module
description: Scaffold a new NestJS module with controller, service, DTOs, entity, and migration
argument-hint: "[module-name]"
---

# New Module

Create a new module named after the argument. Use `src/modules/example/` as the reference implementation. Follow these steps exactly.

## 1. Directory structure

```
src/modules/[module-name]/
├── [module-name].module.ts
├── [module-name].controller.ts
├── [module-name].service.ts
├── dto/
│   ├── create-[module-name].dto.ts
│   └── update-[module-name].dto.ts
└── entities/
    └── [module-name].entity.ts
```

## 2. Entity

- `@PrimaryGeneratedColumn('uuid')` for the id
- Include `@CreateDateColumn()` and `@UpdateDateColumn()`
- Define all columns with appropriate TypeORM decorators
- Add relationship decorators if needed

## 3. DTOs

- Create DTO: `class-validator` decorators and `@ApiProperty()` on every field
- Update DTO: `export class UpdateDto extends PartialType(CreateDto) {}`

## 4. Service

- Inject repository with `@InjectRepository(Entity)`
- Implement: create, findAll, findOne, update, remove
- Throw `NotFoundException` when entity not found
- Inserts: `this.repository.create()` then `this.repository.save()`
- Updates: `this.repository.merge()` then `this.repository.save()`

## 5. Controller

- `@ApiTags('ModuleName')` and `@Controller('module-name')`
- `@ApiOperation({ summary: '...' })` and `@ApiResponse()` on every endpoint
- Auth guards aren't applied anywhere yet; ask the user which roles should access the endpoints before adding any
- Keep it thin; delegate to the service

## 6. Module

- Import `TypeOrmModule.forFeature([Entity])`
- Register controller and service
- Export the service if other modules need it

## 7. Register in AppModule

- Import the new module in `src/app.module.ts`

## 8. Generate migration

```bash
npm run typeorm -- migration:generate -d src/config/data-source.ts src/database/migrations/Add[ModuleName]Table
```

## 9. Verify

```bash
npm run lint
npm run build
npm run test
```
