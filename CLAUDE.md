# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Development
pnpm run start:dev        # watch mode
pnpm run start:debug      # debug + watch

# Build & Production
pnpm run build
pnpm run start:prod

# Testing
pnpm run test             # all unit tests (*.spec.ts under src/)
pnpm run test:watch       # watch mode
pnpm run test:e2e
pnpm run test:cov

# Code quality
pnpm run lint             # ESLint with auto-fix
pnpm run format           # Prettier

# Database migrations (TypeORM CLI via ts-node)
pnpm run migration:generate -- src/migrations/<MigrationName> -d src/config/typeorm.config.ts
pnpm run migration:run
pnpm run migration:revert
pnpm run migration:show

# Seed admin user
pnpm run seed:admin
```

> Node >=22.12.0 required. Package manager: **pnpm**.

## Architecture

### Framework & Stack

NestJS (v11) with TypeScript on top of PostgreSQL via TypeORM. Authentication is delegated to **Clerk** (JWT verification). File uploads go to **Cloudinary**. Email via **SendGrid** (`@sendgrid/mail`). Throttling is global (100 req / 60 s). `synchronize: false` — all schema changes must go through migrations.

### Module Layout (`src/modules/`)

| Module | Purpose |
|---|---|
| `auth` | Sign-up / login; Clerk token verification; `ClerkService` wraps Clerk API |
| `buyerOnboarding` | Buyer business registration, identity verification, team invitations |
| `sellerOnboarding` | Seller business registration, identity verification, capabilities/services setup |
| `listing` | Warehouse listing CRUD (multi-step draft → publish), image uploads, watchlist |
| `booking` | Booking lifecycle, billing plans, extensions, cron-based status transitions |
| `payment` | Payment records, FLX platform charges, buyer/seller finance views, invoices |
| `inventory` | Per-booking inventory metadata and analytics |
| `shipments` | Inbound/outbound shipment tracking |
| `users` | Admin user management, role assignment, verification |

`src/modules/common/` holds shared services that are **not NestJS-providable as a module** — they are instantiated directly inside whichever module needs them:

- `PaginationService` — normalises `page`/`limit` query params (max 100)
- `TransactionService` — wraps `DataSource.transaction()` for multi-repo atomic writes
- `DateService` — date utilities
- `MailService` — SendGrid wrapper
- `CloudinaryService` + `FileService` — upload pipeline
- `UserOnboardingService` — shared onboarding step helpers
- `VerificationUserService` — identity document verification helpers
- `GeocodingService` — address geocoding

### Guards (global, applied in `AppModule`)

1. **`ClerkAuthGuard`** — verifies the Clerk JWT from the `__session` / `token` cookie, looks up `UserEntity` by `clerkUserId`, attaches `request.userId` and `request.role`. Use `@SkipAuth()` on public endpoints.
2. **`ThrottlerGuard`** — rate limiting.
3. **`TeamRoleGuard`** — enforces team-level role restrictions (separate from user-level `@Roles()`).

Decorator shortcuts:
- `@SkipAuth()` — bypass `ClerkAuthGuard`
- `@Roles(UserRole.ADMIN)` — restrict to specific `UserRole` enum values
- `@CurrentUserId()` — parameter decorator that extracts `request.userId`

### Entity Relationships (simplified)

```
UserEntity (clerkUserId, role, type)
  ├─ IqamaHolderEntity / CitizenHolderEntity / VisaHolderEntity  (identity docs)
  ├─ BuyerEntity (1:N via owner)
  │    ├─ BusinessEntity
  │    ├─ BusinessTeamMemberEntity
  │    └─ WatchlistEntity → ListingEntity
  └─ SellerEntity (1:N via owner)
       ├─ BusinessEntity
       ├─ SellerTeamMemberEntity
       ├─ SellerServicesEntity
       ├─ SellerStorageTypesEntity
       └─ ListingEntity
            ├─ ListingImageEntity
            └─ BookingEntity
                 ├─ BookingPriceBreakdownEntity
                 ├─ BookingBillingPlanEntity
                 ├─ BookingExtensionEntity
                 ├─ BookingPaymentEntity
                 └─ InventoryMetaEntity
```

### Configuration & Environment

All environment variables are validated at startup via Joi in `src/config/environment-validations.ts`. Required variables:

```
DATABASE_URL          # postgres connection string
CLERK_SECRET_KEY
CLOUDINARY_CLOUD_NAME / API_KEY / API_SECRET
MAIL_KEY              # SendGrid API key
MAIL_FROM             # sender email
```

Optional but important: `DB_SSL`, `ALLOWED_ORIGINS`, `COOKIE_SAMESITE/SECURE/DOMAIN`, `CLERK_API_BASE_URL`, `FRONTEND_BASE_URL`.

The TypeORM CLI config lives at `src/config/typeorm.config.ts` (used only for migrations — not the runtime config in `AppModule`).

### Response / DTO Conventions

- Request DTOs use `class-validator` decorators.
- Response DTOs follow a pattern of `responses/dtos/*.response.dto.ts` alongside Swagger decorator files (`*.swagger.ts`).
- Mappers in `mapper/` folders convert entities → response DTOs; keep business logic out of mappers.
- Common pagination query params extend from `src/modules/users/dtos/pagination-query.dto.ts` pattern.

### Migrations

Never use `synchronize: true`. Generate a migration after any entity change:

```bash
pnpm run migration:generate -- src/migrations/DescriptiveName -d src/config/typeorm.config.ts
pnpm run migration:run
```

Migrations live in `src/migrations/` with Unix-timestamp prefixes.
