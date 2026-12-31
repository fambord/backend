---
name: optimize-codebase
description: Audit the backend for code quality, security, performance, and consistency issues
---

# Codebase Optimization

Audit the Fambord backend against the project's standards. **Report findings first** as a prioritized list with file paths. Do not change code until the user confirms which items to fix.

## 1. Code Quality
- Unnecessary `any` and missing null handling (the project isn't in strict mode)
- Missing DTO validation decorators
- Business logic without tests
- Missing Swagger decorators (`@ApiTags`, `@ApiOperation`, `@ApiResponse`, `@ApiProperty`)

## 2. Security
- Endpoints missing authentication or role guards
- Passwords or sensitive data in responses
- Input validation gaps
- Role-based access control correctness

## 3. Performance
- N+1 query problems
- Missing database indexes
- Missing or inconsistent pagination
- Oversized responses

## 4. Consistency
- Modules that don't follow the standard structure
- Naming convention violations
- Inconsistent error handling
- Import organization

## Commands

```bash
npm run lint
npm run build
npm run test:cov
npm run schema:log   # pending schema drift vs. entities
```

## Checklist
- [ ] Modules follow the standard structure
- [ ] DTOs have validation decorators
- [ ] Services handle errors with NestJS exceptions
- [ ] Controllers have Swagger documentation
- [ ] Queries are optimized
- [ ] Tests cover business logic
- [ ] Security best practices are applied
