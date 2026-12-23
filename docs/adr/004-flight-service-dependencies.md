# ADR-004 – Isolate reservation rules with services, repositories and dependency injection

**Status** · Accepted, documented retrospectively against commit `da9413d`.

## Context

Creating a reservation involves checking a flight, calculating the fare, assigning a PNR, saving passengers, updating inventory and sending a confirmation. Exercising these rules through a real HTTP server, PostgreSQL and an SMS provider on every test would make failures difficult to isolate.

## Decision

Keep HTTP binding in controllers and coordinate business rules in application services. Define repository contracts in Domain and implement their queries with EF Core in Data. Register services and repositories with scoped lifetimes in IOC. Inject dependencies through constructors so tests can substitute the external operations.

| Boundary | Example | Reason |
| --- | --- | --- |
| Controller to service | `IBookingService` | Keep HTTP response details out of reservation rules |
| Service to persistence | `IFlightRepository`, `IBookingRepository` | Express flight lookup and reservation writes in domain terms |
| Service to external delivery | `ISmsSender` | Verify confirmation behavior without sending a real message |
| DTO to entity | `FlightBookingProfile` | Centralize mapping while leaving totals, inventory and PNR assignment in the service |

Use the same scoped database context for the flight lookup and reservation write. The loaded flight must remain tracked for the subsequent save to persist its updated availability. Changing the lookup to a detached query requires an explicit update strategy.

## Alternatives and trade-offs

- **Use DbContext directly in controllers.** This reduces the number of types but mixes request handling, persistence and business rules.
- **Introduce a generic repository for every entity.** It reduces some repetitive code but gives little guidance for operations such as paginated flight search or loading booking passengers.
- **Add a separate unit-of-work wrapper.** EF Core already tracks changes and saves them together. A wrapper alone would not resolve concurrent seat allocation.

## Consequences

The service tests can exercise fare calculations and failure paths without network access. The cost is additional interfaces, registrations and mapping configuration. Application still references the Data project directly, so the project dependency graph does not fully isolate infrastructure.

A successful database save and successful SMS delivery are separate outcomes. The current service sends after saving. A delivery failure must not be interpreted as evidence that no reservation exists. Revisit the delivery design if reliable retries become a requirement.

## Verification and review

From `backend/flight-service`, run `dotnet test FlightBooking.sln`. The unit tests use the application mapping profile and substitute repositories, file storage and SMS. They verify service behavior including insufficient seats, totals and PNR generation. The search test checks the service's query forwarding and result mapping. SQL filtering and persistence require integration tests.

Review this decision if repository contracts become simple copies of EF APIs or if a use case needs coordination across independent stores.

**Evidence** · [Service](../../backend/flight-service/Application/Services/Implementations/BookingService.cs) · [Flight repository](../../backend/flight-service/Data/Repositories/FlightRepository.cs) · [Registrations](../../backend/flight-service/IOC/Dependencies/DependencyContainer.cs) · [Tests](../../backend/flight-service/FlightBooking.Tests/)
