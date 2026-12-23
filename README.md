<div align="center">

# AI Flight Booking

**A flight reservation platform with a Persian, right-to-left interface and two backend services.**

Vue 3 · TypeScript · Pinia · FastAPI · ASP.NET Core 9 · PostgreSQL

[Getting started](#getting-started) · [Architecture](#architecture) · [API reference](#api-reference) · [Testing](#testing) · [Code gallery](#code-gallery)

</div>

## Overview

AI Flight Booking supports flight search, passenger entry, reservations, account management, and airline operations. The browser accesses the application and its APIs through a single origin. A Vue application handles the interface, a FastAPI service manages identity and profiles, and an ASP.NET Core service manages flights and bookings. Both services use the same PostgreSQL database.

The interface is Persian and RTL. This README and the frontend setup guide are in English. AI-assisted search and recommendations are not implemented in this version.

## Features and scope

| Area              | Available behavior                                                                                            |
| ----------------- | ------------------------------------------------------------------------------------------------------------- |
| Flight discovery  | Airport selection, Persian calendar, passenger count, flight details, and price sorting                       |
| Reservations      | Passenger validation, booking creation, reservation history, and printable tickets                            |
| Customer accounts | Registration, phone/password login, profile updates, avatar uploads, and password changes                     |
| Airline accounts  | Registration, role-specific navigation, flight creation, and flight passenger lists                           |
| Administration    | City and airport creation with image uploads; identity APIs also expose user management                       |
| Presentation      | Responsive layouts, RTL navigation, accessible dialogs, loading/error states, and empty states                |
| Verification      | Browser regression tests, identity service tests, and integration tests against real HTTP APIs and PostgreSQL |

Permanent travelers, account deletion, notification preferences, and two-factor authentication currently have interface previews without connected persistence. Payment history displays booking amounts; a bank payment gateway is not integrated. Newly registered airlines are inactive until approved by an administrator.

## Architecture

```mermaid
flowchart LR
    Browser[Browser] --> Web[Vue SPA / Vite :5173]
    Web -->|/auth, /profile, /static| Identity[FastAPI :8000]
    Web -->|/api, /images| Flights[ASP.NET Core :5041]
    Identity --> Database[(Shared PostgreSQL)]
    Flights --> Database
```

The single public development port is **5173**. The two backend processes listen on internal development ports and are reached through Vite's proxy. Running Vite does not start the backend services. Static production hosting requires equivalent reverse-proxy rules.

### Repository layout

```text
.
├── Front/
│   ├── src/
│   │   ├── pages/                 # Pages, page-specific components, and local logic
│   │   ├── components/            # Shared forms, flight components, and UI primitives
│   │   ├── composables/           # Shared request and booking logic
│   │   ├── layouts/               # Public, authentication, and account layouts
│   │   ├── services/              # HTTP client and account/travel API adapters
│   │   ├── stores/                # Authentication, airport catalog, and booking state
│   │   ├── router/                # Routes and client-side access guards
│   │   ├── types/                 # API and domain interfaces
│   │   └── assets/                # Global styles and design tokens
│   ├── public/assets/             # Images, project branding, and fonts
│   ├── tests/
│   │   ├── fixtures/              # Controlled API responses for browser tests
│   │   └── integration/           # Disposable database and real-service test hosts
│   └── context/                   # Architecture, API contracts, and implementation notes
├── backend/
│   ├── identity-service/
│   │   └── app/
│   │       ├── core/modules/      # Authentication, profile, and user management
│   │       ├── core/config.py     # Environment configuration
│   │       ├── database.py        # SQLAlchemy engine and database sessions
│   │       └── tests/             # Identity API tests
│   └── flight-service/
│       ├── FlightBooking.API/     # HTTP controllers, application startup, and static files
│       ├── Application/           # Services, mapping profiles, and integrations
│       ├── Domain/                # Entities, DTOs, enums, and repository contracts
│       ├── Data/                  # EF Core context, repositories, and migrations
│       └── IOC/                   # Dependency injection registrations
├── docs/images/                   # Screenshots of actual project code
├── agent.md                       # Development workflow and repository conventions
└── README.md
```

`backend/flight-service/FlightBooking.API/Program.cs` is the API entry point. The additional `Program.cs` at the service root is not the startup project used by the commands below.

### Technology stack

| Layer                  | Technologies                                                     |
| ---------------------- | ---------------------------------------------------------------- |
| Frontend               | Vue 3, TypeScript 6, Vite 8, Vue Router, Pinia                   |
| Styling and components | Tailwind CSS 4, Reka UI/shadcn-vue primitives, Lucide icons      |
| Dates                  | `@internationalized/date`, Persian calendar, Gregorian API dates |
| Identity               | Python, FastAPI, Pydantic, SQLAlchemy, Argon2, JWT               |
| Flight service         | .NET 9, ASP.NET Core, EF Core, Npgsql, AutoMapper                |
| Database               | PostgreSQL shared by both services                               |
| Testing                | Playwright, pytest, HTTP clients, disposable PostgreSQL          |

## Getting started

### 1. Prerequisites

Install Git and the following tools before continuing:

| Tool       | Requirement                                                                    |
| ---------- | ------------------------------------------------------------------------------ |
| Node.js    | `^22.18.0` or `>=24.12.0`, as declared in `Front/package.json`                 |
| npm        | Compatible with your Node.js installation; use the committed lockfile          |
| Python     | Python 3.12 was used for verification; virtual environment support is required |
| .NET SDK   | .NET 9, matching the backend target framework                                  |
| PostgreSQL | PostgreSQL 16 was used for integration verification                            |
| Browser    | Playwright Chromium or an installed Chrome/Chromium executable                 |

For real-service integration tests, PostgreSQL **server binaries**, including `initdb` and `pg_ctl`, must be installed. A PostgreSQL client alone is insufficient. The commands below use a POSIX shell; adapt activation and environment-variable syntax when using Windows.

### 2. Install dependencies

From the repository root:

```bash
cd Front
npm ci
cd ..

python3 -m venv backend/identity-service/.venv
backend/identity-service/.venv/bin/python -m pip install \
  -r backend/identity-service/requirements.txt

dotnet restore backend/flight-service/FlightBooking.sln
```

### 3. Create the shared database

Connect as a PostgreSQL administrator and create an application role and database. Choose your own local password:

```sql
CREATE ROLE flight_app WITH LOGIN PASSWORD 'replace-with-your-local-password';
CREATE DATABASE aiflightbooking OWNER flight_app;
```

Both services must point to this same database. Identity users, roles, and airline records are shared with the flight service through their mapped tables.

### 4. Configure identity

```bash
cp backend/identity-service/.env.example backend/identity-service/.env
```

Edit the new `.env` file with your database credentials and a randomly generated JWT signing secret. Generate a secret with:

```bash
backend/identity-service/.venv/bin/python -c \
  'import secrets; print(secrets.token_urlsafe(48))'
```

| Variable                      | Purpose                     | Default/example       |
| ----------------------------- | --------------------------- | --------------------- |
| `DB_USER`                     | PostgreSQL application role | `flight_app`          |
| `DB_PASSWORD`                 | PostgreSQL role password    | Your local password   |
| `DB_HOST`                     | PostgreSQL host             | `127.0.0.1`           |
| `DB_PORT`                     | PostgreSQL port             | `5432`                |
| `DB_NAME`                     | Shared database             | `aiflightbooking`     |
| `SECRET_KEY`                  | JWT signing secret          | Set a generated value |
| `ALGORITHM`                   | JWT algorithm               | `HS256`               |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Access token lifetime       | `1440`                |

The identity service loads `.env` relative to its own directory, not the shell's working directory. Local `.env` files are excluded from Git.

### 5. Apply the database migrations

Set `Jwt__SecretKey` in each .NET terminal to the same HS256 signing secret used by FastAPI (`SECRET_KEY`, at least 32 UTF-8 bytes). Keep this value out of Git and Vite. Set the connection string in the terminal used for .NET commands. Use the same database credentials configured for identity:

```bash
export ConnectionStrings__DefaultConnection='Host=127.0.0.1;Port=5432;Database=aiflightbooking;Username=flight_app;Password=replace-with-your-local-password'

dotnet tool install --global dotnet-ef --version 9.0.15
export PATH="$PATH:$HOME/.dotnet/tools"

dotnet ef database update \
  --project backend/flight-service/Data \
  --startup-project backend/flight-service/FlightBooking.API
```

If `dotnet-ef` is already installed, ensure its major version matches EF Core 9. Migrations initialize the schema and role records. A normal installation does not create demonstration users, cities, airports, or flights. Administrator provisioning is a separate database/bootstrap responsibility; customer registration is available in the application.

### 6. Start the services

Use three terminals. Start the identity service first, from the repository root:

```bash
cd backend/identity-service
.venv/bin/python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

In another terminal, from the repository root, set `ConnectionStrings__DefaultConnection` as shown above and start the flight API:

```bash
export ASPNETCORE_ENVIRONMENT=Development

dotnet run \
  --project backend/flight-service/FlightBooking.API \
  --no-launch-profile \
  --urls http://127.0.0.1:5041
```

The explicit URL avoids the launch profile's different default port. In the third terminal:

```bash
cd Front
cp .env.example .env.local
npm run dev
```

Open **http://127.0.0.1:5173**. Identity API documentation is available at **http://127.0.0.1:8000/docs**. With the flight service in Development, Swagger is available at **http://127.0.0.1:5041/swagger**.

### Frontend configuration

```dotenv
VITE_API_BASE_URL=
ACCOUNT_API_TARGET=http://127.0.0.1:8000
TRAVEL_API_TARGET=http://127.0.0.1:5041
```

Keep `VITE_API_BASE_URL` empty for same-origin requests. The target variables configure the Vite server; they are not browser credentials. Restart Vite after changing `.env.local`. Vite uses a strict port: stop a conflicting process or explicitly choose another port with `npm run dev -- --port 5174`.

## API reference

The following routes are used by the existing interface. Full identity schemas are exposed through FastAPI's generated documentation; flight DTOs are in `backend/flight-service/Domain/DTOs`.

| Service  | Method and route                                 | Purpose                                           |
| -------- | ------------------------------------------------ | ------------------------------------------------- |
| Identity | `POST /auth/register/customer`                   | Register a customer                               |
| Identity | `POST /auth/register/airline`                    | Register an airline awaiting approval             |
| Identity | `POST /auth/login`                               | OAuth2 form login with phone number as `username` |
| Identity | `GET /profile/me`                                | Read the authenticated user's profile and role    |
| Identity | `PUT /profile/update/{customer\|airline\|admin}` | Update the corresponding profile                  |
| Identity | `POST /profile/upload-avatar`                    | Upload an avatar using multipart field `file`     |
| Identity | `PUT /profile/change-password`                   | Change the current password                       |
| Flights  | `GET /api/Cities`, `GET /api/Airports`           | Read location catalogs                            |
| Flights  | `GET /api/Airports/{id}`                         | Read an airport                                   |
| Flights  | `GET /api/Flights`                               | Search paginated flights                          |
| Flights  | `GET /api/Flights/{id}`                          | Read flight details                               |
| Flights  | `GET /api/Flights/{id}/passengers`               | Read a flight's passengers                        |
| Flights  | `POST /api/Bookings`                             | Create a booking and its passengers               |
| Flights  | `GET /api/Bookings         `                     | Read the signed-in user's bookings                            |
| Flights  | `GET /api/Bookings/{bookingId}/passengers`       | Read a booking's passengers                       |
| Flights  | `POST /api/Cities`, `POST /api/Airports`         | Create locations using multipart data             |
| Flights  | `POST /api/Flights`                              | Create a flight                                   |

### Data and integration conventions

- **Money:** prices and totals are in Iranian rials; there is no implicit toman conversion.
- **Dates:** the interface displays the Persian calendar. Search dates and birth dates are sent as Gregorian `YYYY-MM-DD`. The flight form interprets input as Tehran time and sends UTC timestamps.
- **Roles:** `1` = administrator, `2` = airline, `3` = customer. Airline IDs are user IDs.
- **Gender:** `0` = male and `1` = female in the current API contract.
- **Responses:** the HTTP layer normalizes PascalCase/camelCase keys and `$values` arrays and supports empty response bodies.
- **Pagination:** flight search returns `items`, `totalCount`, `pageNumber`, and `pageSize`. The frontend aggregates pages of up to 100 items to retain its current list and sorting behavior.
- **Booking creation:** the current API returns `201 Created` with an empty body. The frontend does not invent a booking ID; history and passenger endpoints supply persisted ticket information.
- **Airline names:** there is no public `/api/Airlines` catalog. Flight cards use the airline ID fallback. The identity airline-management endpoint is administrator-only.
- **Files:** identity avatars are served under `/static/uploads/`; city and airport images are served under `/images/` by the flight service.
- **Authentication:** the frontend sends a Bearer token and clears its session after an authenticated API request returns `401`. Route guards control navigation; server-side authorization remains a backend responsibility.

## Testing

### Build and browser regression tests

```bash
cd Front
npm run build
npm run format:check
npx playwright install chromium
npm run test:e2e
```

`build` runs TypeScript checking before the production build. Browser regression tests use controlled API fixtures to verify UI behavior and request contracts.

To use an installed Chrome executable instead:

```bash
PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/bin/google-chrome npm run test:e2e
```

### Real-service integration tests

From `Front/`:

```bash
python3 -m venv /tmp/aiflight-test-venv
/tmp/aiflight-test-venv/bin/python -m pip install \
  -r tests/integration/requirements.txt

PYTHON_COMMAND=/tmp/aiflight-test-venv/bin/python \
PG_BIN=/usr/lib/postgresql/16/bin \
PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/bin/google-chrome \
npm run test:integration
```

Set `DOTNET_COMMAND` to the SDK executable if `dotnet` is not in `PATH`. Adjust `PG_BIN` for your PostgreSQL server installation. Omit the browser executable variable when using Playwright's installed Chromium. PostgreSQL initialization must run as a regular, non-root user.

The runner provisions a separate PostgreSQL cluster, creates the EF model, seeds 105 flights and test accounts, and starts both real service implementations plus Vite on temporary ports. Browser requests pass through the frontend proxy without API mocking. SMS is disabled in the integration host. Database files, uploaded images, build artifacts, and service processes are cleaned up afterward; logs remain in the printed `/tmp/aiflight-integration-*` directory.

Coverage includes registration/login, profile persistence, paginated search, booking creation with an empty `201` response, seat reduction, ticket history, avatars, password changes, `401`/`422` errors, city/airport image uploads, and airline flight creation.

The identity pytest suite runs as part of this command, using its own in-memory SQLite fixtures. The C# integration host uses the production controllers, services, and repositories, but supplies test bootstrap and a no-op SMS sender. This suite does **not** validate production startup, the migration chain, or actual SMS delivery.

### Recorded verification

On December 20, 2026, the integration work passed **4 real-service browser scenarios**, **34 identity tests**, and **8 browser regression tests**. The frontend production build also passed. See the [change log](Front/context/changes.md) for scope and subsequent checks; these results are recorded runs, not a CI status badge.

## Code gallery

These screenshots show actual source excerpts from this repository, rendered with syntax highlighting and source line numbers. Source paths and line ranges are recorded in [the screenshot manifest](docs/images/sources.json).

### Typed API integration

![Typed flight search adapter and pagination](docs/images/api-client.png)

Source: [Frontend travel API adapter](Front/src/services/travel.ts).

<details>
<summary><strong>Flight search and database pagination</strong></summary>

![EF Core flight filtering and pagination](docs/images/flight-search.png)

Source: [Flight repository](backend/flight-service/Data/Repositories/FlightRepository.cs).

</details>

<details>
<summary><strong>Identity routes and dependency injection</strong></summary>

![FastAPI authentication routes](docs/images/identity-routes.png)

Source: [Authentication router](backend/identity-service/app/core/modules/auth/router.py).

</details>

## Deployment notes

1. Build the frontend with `npm run build` and serve `Front/dist` with SPA fallback to `index.html`.
2. Reverse-proxy `/auth`, `/profile`, `/static`, and `/uploads` to identity; proxy `/api` and `/images` to the flight service. Vite configuration is not applied by a static production host.
3. Configure both services for the same PostgreSQL database. Apply migrations deliberately and back up persistent data before schema changes.
4. Provide persistent writable storage for identity `app/static/uploads` and flight API `wwwroot/images`. Keep database credentials and JWT/SMS secrets outside version control and browser environment variables.
5. Configure TLS and supply the shared JWT key at runtime. The flight API checks account status and roles, and restricts passenger lists to their owners. Use the flight-service directory as the Docker build context.
6. Review `BookingService` and `SmsSender` before enabling delivery: the current booking service uses a fixed recipient, and the provider expects `SmsSettings:x-api-key` and `SmsSettings:LineNumber`. Integration testing intentionally disables delivery.

## Troubleshooting

| Symptom                                              | Check                                                                                                                                |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `npm` cannot find `package.json`                     | Run it inside `Front/`. If a folder was moved or restored, `cd` to its absolute path again and check `pwd -P`.                       |
| Vite reports the port is occupied                    | Stop the conflicting process or explicitly choose another port; `strictPort` prevents silent port changes.                           |
| API requests return `502` or connection errors       | Start both backend processes, check proxy targets, and confirm the flight API uses port 5041 as configured in the launch profile. |
| Identity fails to load configuration                 | Check `backend/identity-service/.env` and all required database/JWT variables.                                                       |
| Login/profile works but bookings fail                | Confirm both services use the same database and that the selected user, airline, and flight records exist.                           |
| Airline cannot log in immediately after registration | The new account requires administrator approval.                                                                                     |
| No flights appear                                    | Verify airports and flights have been created and the Gregorian search date matches stored flights.                                  |
| Image URLs return `404`                              | Check persistent upload directories and the `/static` and `/images` reverse proxies.                                                 |
| Integration runner cannot find PostgreSQL            | Point `PG_BIN` at the directory containing both `initdb` and `pg_ctl`.                                                               |
| Browser cannot start                                 | Install Playwright Chromium or provide `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH`.                                                        |
| Local requests are affected by a system proxy        | Set `NO_PROXY=127.0.0.1,localhost` for local development and testing.                                                                |

## Development conventions

Keep page-specific components and logic beside their page, share reusable UI through `src/components`, and keep network contracts in `src/services`. Update DTOs and integration notes together when changing API behavior. Use real persistence to validate integration work; a passing mocked browser test alone is not proof of a working backend connection.

Start with the [frontend guide](Front/README.md), [architecture notes](Front/context/architecture.md), [page map](Front/context/pages.md), and [API integration notes](Front/context/integration.md). Repository workflow rules are in [agent.md](agent.md).
