# ADR-002 – Share PostgreSQL and use one EF Core migration history

**Status** · Accepted, documented retrospectively against commit `da9413d`.

## Context

FastAPI creates users and manages customer, airline and administrator profiles. A flight belongs to an airline and a reservation refers to a user. Both runtimes must interpret the same identifiers, foreign keys and role values. Two independent definitions of the same table can drift even when each service passes its own tests.

## Decision

Keep one PostgreSQL database. Use the flight service's EF Core migrations as the versioned schema history for the shared tables. FastAPI maps the identity tables with SQLAlchemy. Coordinate schema changes in both models before deployment.

| Concern | Responsible code |
| --- | --- |
| Identity behavior and account updates | FastAPI identity modules |
| Flights, bookings and passenger persistence | ASP.NET Core flight service |
| Versioned table definitions, indexes and role seed | EF Core context and migrations |

Keep the role IDs stable across runtimes. The migration seed defines 1 for Admin, 2 for Airline and 3 for Customer. Normal migration does not provision demo credentials or flight inventory. Keep test accounts and synthetic flights in isolated test fixtures.

## Alternatives and trade-offs

- **Separate databases.** This gives stronger deployment isolation. Checking that a booking references a valid user would then require an API contract or synchronized identity data instead of a local foreign key.
- **Independent EF Core and Alembic histories for the same tables.** Each team could work in its own ORM, but overlapping changes would require an explicit ordering and conflict-resolution process.
- **A standalone SQL snapshot.** Convenient for one-time setup, but an older snapshot cannot establish that all subsequent upgrades work.

## Consequences

Shared constraints protect referential integrity and avoid duplicating identity records. A column rename or a change to nullability can still break the other runtime. For a required column, introduce a compatible schema first, deploy updated readers and writers, backfill existing rows and only then enforce the final constraint.

A shared database alone does not prevent overselling. The current reservation service checks seats before decrementing the loaded entity. Concurrent requests can observe the same availability. Atomic seat allocation and a concurrent booking test remain open work.

## Verification and review

1. Apply the migration chain to an empty disposable PostgreSQL database and separately upgrade a database at the preceding migration.
2. Check role IDs, uniqueness constraints and foreign keys. Register a customer through FastAPI and verify that a booking can reference that account.
3. Compare the resulting schema with both ORM mappings. Plan a backup and recovery path before destructive migrations.

The existing integration host uses `EnsureCreatedAsync` and supplies its own fixtures. That test cannot verify the migration chain. Revisit shared storage if independent deployments require incompatible schema schedules.

**Evidence** · [EF context](../../backend/flight-service/Data/Context/FlightBookingContext.cs) · [Migrations](../../backend/flight-service/Data/Migrations/) · [SQLAlchemy models](../../backend/identity-service/app/core/modules/users/models.py) · [Test host](../../Front/tests/integration/flight-host/Program.cs)
