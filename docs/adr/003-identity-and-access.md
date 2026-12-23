# ADR-003 – Issue JWTs in FastAPI and enforce permissions at the API boundary

**Status** · Accepted for identity and browser sessions at `da9413d`. Flight API enforcement is proposed and remains incomplete.

## Context

The same person can navigate between public search and private account features. A customer should see their own reservations, while an airline should see passengers only for its own flights. Hiding a link in Vue cannot establish permission for the HTTP request.

## Decision in use

FastAPI verifies passwords with Argon2 and issues signed JWT access tokens containing `user_id`, `role_id` and an expiration. The Vue HTTP client sends the bearer token on authenticated requests. FastAPI validates the token, loads the current user and rejects inactive accounts. Its dependencies check the current database role for restricted operations.

Use the client role to guide navigation. Make authorization decisions in the API that serves the resource. The distinction matters when an administrator disables an account after token issuance.

## Enforcement gap and proposed policy

The current ASP.NET Core startup calls `UseAuthorization()` without configuring JWT authentication. Its controllers do not yet enforce the policy below. The existing bookings client still supplies a user ID.

| Operation | Required behavior for the flight API |
| --- | --- |
| Read catalogs and search public flights | Allow anonymous access |
| Create a city or airport | Require an active administrator |
| Create a flight or list an airline's passengers | Require an active airline and check ownership of the flight where applicable |
| Create or list personal bookings | Derive the account ID from the authenticated identity |
| Read passengers for a booking | Verify ownership before returning personal data |

Before rollout, agree on signing-key management, accepted algorithm, issuer, audience, required claims and how blocked accounts are handled. Coordinate changes to the URL and request body with the Vue client. A valid role alone cannot establish ownership of a specific record.

## Alternatives and trade-offs

- **Server-side sessions.** Central revocation is straightforward but both runtimes need a common session store or an identity lookup.
- **Gateway-only authorization.** A gateway can validate credentials centrally. Resource ownership still depends on application data available to the flight service.

Bearer tokens work across the two runtimes, but copied tokens may remain usable until expiry. Protect transport and signing material, avoid recording tokens in logs and review browser storage exposure.

## Verification and review

Check missing, expired and invalid credentials for HTTP 401. Check wrong roles and blocked accounts for denial. Test two distinct customers and two airlines so a permitted role cannot read another owner's passenger data. Confirm public search still works without login.

The existing identity tests cover login and role checks. Flight ownership and cross-service authorization need separate tests before this policy can be considered implemented. Revisit token lifetime and revocation when access rules change.

**Evidence** · [Identity security](../../backend/identity-service/app/core/security.py) · [Login service](../../backend/identity-service/app/core/modules/auth/services.py) · [Flight API startup](../../backend/flight-service/FlightBooking.API/Program.cs) · [Booking controller](../../backend/flight-service/FlightBooking.API/Controllers/BookingsController.cs) · [Vue travel client](../../Front/src/services/travel.ts)
