# Concert Ticket Booking API

## Summary

Concert Ticket Booking API is a NestJS modular monolith built with TypeORM and MySQL. The system supports customer booking flows and operator workflows for a flash-sale style ticketing product.

Main capabilities:

- Browse concerts and ticket categories.
- Reserve tickets with an idempotency key.
- Apply seeded voucher campaigns with global and per-user usage limits.
- Track booking status and reservation expiration.
- Manage concerts, ticket categories, inventory, and booking status as an operator.

Important design points:

- Ticket availability is tracked by counters: `totalQuantity`, `reservedQuantity`, and `soldQuantity`.
- Reservation uses database transactions and atomic conditional updates to prevent overselling.
- Booking retries are protected by a unique `(userId, idempotencyKey)` constraint.
- Voucher usage is updated transactionally together with the booking reservation.
- Payment is mocked by the booking pay endpoint; there is no real payment gateway integration.

API base URL:

```txt
http://localhost:8080/api/v1
```

Swagger:

```txt
http://localhost:8080/api/v1/api-docs
```

## How To Setup & Run Codebase In Local

### Requirements

- Node.js 22+
- pnpm
- MySQL 8+

### Environment

Create a local environment file:

```bash
cp .env.example .env
```

Example local configuration:

```env
PORT=8080
DB_TYPE=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=root
DB_DATABASE=booking
DB_SYNCHRONIZE=false
JWT_ACCESS_SECRET=your-local-access-secret
JWT_ACCESS_EXPIRED=1h
JWT_REFRESH_SECRET=your-local-refresh-secret
JWT_REFRESH_EXPIRED=7d
```

### Install Dependencies

```bash
pnpm install
```

### Database Setup

Migration-based setup, create the booking database in MySQL. Then run:

```bash
pnpm run migration:run
pnpm run seed
```

### Seeded Data

Seeded accounts:

| Email                     | Password          | Role    |
| ------------------------- | ----------------- | ------- |
| `admin@booking.local`     | `Admin@123456`    | `admin` |
| `customer@booking.local`  | `Customer@123456` | `user`  |
| `customer1@booking.local` | `Customer@123456` | `user`  |

Seeded vouchers:

- `FLASHSALE20`
- `VIP100K`
- `WELCOME50K`

### Run The App


```bash
pnpm run start
```

Development mode with HMR:

```bash
pnpm run dev
```

Production mode after build:

```bash
pnpm run build
pnpm run start:prod
```

### Verification Checklist

```bash
pnpm run format
pnpm run build
pnpm run test:cov
```

## Coding Guideline & Convention

### Project Structure

Business modules live under `src/modules`.

Each module should follow this shape:

```txt
module-name/
  dto/
  entities/
  controller/
    module-name.controller.ts
  service/
    module-name.service.ts
  module-name.module.ts
```

Responsibilities:

- Controllers handle HTTP transport, route guards, params, query, body, and response DTO metadata.
- DTOs own validation decorators, request/response shape, and Swagger metadata.
- Services own business rules, persistence orchestration, and transaction boundaries.
- Entities describe database tables, relations, indexes, and constraints.

### How To Code A New API

1. Create or update the DTO under the module `dto/` folder.
2. Add validation decorators from `class-validator`.
3. Add Swagger metadata with `@ApiProperty` or `@ApiPropertyOptional`.
4. Implement business logic in the module service.
5. Add the controller route and keep it thin.
6. Return DTO-compatible objects and let the response interceptor normalize the response.
7. Add focused unit tests for service rules and controller behavior.
8. Run format, build, and tests before submitting changes.

Use NestJS HTTP exceptions consistently:

- `BadRequestException` for invalid business input.
- `NotFoundException` for missing resources.
- `ConflictException` for concurrent updates or state conflicts.

### Transactions And Concurrency

Use `DataSource.transaction` for flows that update more than one row or table. In this codebase, reservation updates ticket inventory, voucher counters, booking, booking items, and voucher redemption counters in one transaction.

Prefer atomic conditional updates for hot paths:

- Reserve tickets only when `totalQuantity - reservedQuantity - soldQuantity >= requestedQuantity`.
- Increment voucher usage only when `usedCount < usageLimit`.
- Update booking status only when the current status still matches the expected status.

Plain repository `save` is acceptable for non-contended metadata changes.

### Formatting

```bash
pnpm run format
```

### How To Run Unit Tests

Run all unit tests:

```bash
pnpm run test
```

Run tests with coverage:

```bash
pnpm run test:cov
```
