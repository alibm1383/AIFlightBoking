# AI Flight Booking — Frontend

A Persian, right-to-left flight booking interface built with Vue 3, TypeScript, Vite, Pinia, Vue Router, and Tailwind CSS. See the [project README](../README.md) for backend installation, shared PostgreSQL setup, API contracts, deployment notes, and code screenshots.

## Install and run

Use Node.js `^22.18.0` or `>=24.12.0`. From this directory:

```bash
npm ci
cp .env.example .env.local
npm run dev
```

Open **http://127.0.0.1:5173**. Start the identity and flight services separately. The Vite development server forwards API requests to them; it does not start them.

```dotenv
VITE_API_BASE_URL=
ACCOUNT_API_TARGET=http://127.0.0.1:8000
TRAVEL_API_TARGET=http://127.0.0.1:5041
```

Keep the API base empty for same-origin access. Restart Vite after changing configuration. The port is strict; choose another explicitly with `npm run dev -- --port 5174` if necessary.

## Structure

| Directory         | Responsibility                                                       |
| ----------------- | -------------------------------------------------------------------- |
| `src/pages`       | Pages, page-specific components, dialogs, and local logic            |
| `src/components`  | Shared inputs, calendar, flight cards, tables, and UI primitives     |
| `src/layouts`     | Public, account, and authentication layouts                          |
| `src/services`    | HTTP requests, response normalization, and API adapters              |
| `src/stores`      | Authentication, airport catalog, and booking state                   |
| `src/composables` | Shared request state and booking-list logic                          |
| `src/router`      | Routes and navigation guards                                         |
| `src/types`       | Typed API and domain models                                          |
| `src/assets`      | Global styles and design tokens                                      |
| `public/assets`   | Project branding, images, and fonts                                  |
| `tests`           | Browser regression tests and real-service integration runner         |
| `context`         | Architecture, requirements, implementation tasks, and change history |

## Commands

| Command                    | Purpose                                                    |
| -------------------------- | ---------------------------------------------------------- |
| `npm run dev`              | Start Vite on port 5173                                    |
| `npm run type-check`       | Check Vue and TypeScript types                             |
| `npm run build`            | Run type checking and build `dist/`                        |
| `npm run preview`          | Preview the production build on port 5173                  |
| `npm run format:check`     | Check formatting                                           |
| `npm run format`           | Format frontend source, tests, and documentation           |
| `npm run test:e2e`         | Run browser regression tests with controlled API fixtures  |
| `npm run test:integration` | Provision isolated real services and run integration tests |

Install the browser once with `npx playwright install chromium`, or set `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` to an installed Chrome executable. Real integration tests also require .NET 9, PostgreSQL server tools, and Python dependencies. See the [integration setup](../README.md#real-service-integration-tests).

## Behavior and contracts

- Prices are displayed in rials. Dates use the Persian calendar in the interface and Gregorian values in API requests.
- The account API supplies role IDs: administrator `1`, airline `2`, customer `3`.
- Flight search aggregates paginated responses while keeping the current list and price sorting.
- Successful booking creation may return an empty `201` body. Ticket history reads persisted bookings and passengers.
- `401` responses clear authenticated sessions. Client-side guards control navigation; backend authorization controls resource access.
- Account settings, permanent travelers, account deletion, and two-factor authentication currently have no connected persistence. Payment amounts come from bookings, not a bank gateway.

## Production hosting

Serve `dist/` with fallback to `index.html`. Forward `/auth`, `/profile`, `/static`, and `/uploads` to identity; forward `/api` and `/images` to the flight service. A static host does not read Vite's proxy configuration.

## Development references

- [Documentation index](context/README.md)
- [Architecture](context/architecture.md)
- [Page map](context/pages.md)
- [Requirements and scope](context/requirements.md)
- [API integration](context/integration.md)
- [Implementation tasks](context/tasks.md)
- [Change log](context/changes.md)

The flight service requires the identity service’s HS256 key via `Jwt__SecretKey`. Never expose it to Vite. The API derives booking and airline ownership from the bearer token.
