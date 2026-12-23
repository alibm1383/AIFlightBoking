# Frontend architecture

The frontend is a Vue 3 SPA using TypeScript, Vue Router, Pinia, Tailwind CSS 4, and Reka UI/shadcn-vue primitives.

## Organization

Pages live in `src/pages/<page>/`, with their private components, dialogs, and composable logic beside them. Shared presentation belongs in `src/components`; shared behavior belongs in `src/composables`. HTTP calls and API contracts belong in `src/services` and `src/types`.

Static images, project branding, and fonts are in `public/assets`. Global design tokens and Tailwind configuration are in `src/assets/main.css`. The [page map](pages.md) lists routes and their implementation folders.

## State and requests

- `auth` stores the token and profile, computes the display name/role/user ID, and handles expiry and logout.
- `catalog` loads airport records with in-flight request deduplication and supplies display-name helpers. The current API has no public airline catalog, so airline IDs are displayed with a fallback label.
- `booking` stores search parameters, the selected flight, and completed receipt data. Session storage preserves the booking flow across navigation and reloads.
- Forms and dialogs keep private state locally. `useTask` separates loading, failure, and success states.
- `services/http.ts` handles authorization headers, response normalization, errors, and empty bodies. `services/travel.ts` aggregates paginated flight responses into the array consumed by existing pages.

## Routes and access

Profile role IDs are administrator `1`, airline `2`, and customer `3`. Route guards control navigation; API services are responsible for server-side access enforcement. Protected account layouts display profile retrieval errors and allow retrying.

## UI and dates

The interface uses Persian text, RTL layout, shared blue design tokens, IRANSans fonts, and project-specific branding. Calendar controls use `PersianCalendar` from `@internationalized/date`, converting selected dates to Gregorian API values. Flight datetime inputs are interpreted in Tehran time and converted to UTC. Monetary amounts use rials.

## Verification

`npm run build` checks TypeScript and builds the application. `npm run test:e2e` verifies UI behavior with controlled fixtures. `npm run test:integration` runs actual identity and flight implementations with isolated PostgreSQL and a separate frontend port. Its C# bootstrap disables SMS; production startup and migrations remain outside that suite. See [integration notes](integration.md) for precise limits.

The travel API derives ownership from the bearer token. Local user IDs scope client state only.
