# Frontend scope and requirements

## Implemented workflows

- Search one-way flights by source airport, destination airport, Gregorian API date, and passenger count. Display price, time, availability, route, and details; retain price sorting.
- Display a Persian calendar while transmitting Gregorian dates. Keep the interface Persian and RTL, with responsive layouts and accessible dialogs.
- Read the current account from `/profile/me` and use role IDs `1` (administrator), `2` (airline), and `3` (customer) for navigation.
- Register customers and airlines, sign in by phone/password, manage the authenticated session, edit the corresponding profile, change passwords, and upload avatars.
- Review flight conditions, enter passengers, validate Iranian national codes and duplicate entries, and submit bookings. Support one to five passengers, subject to available seats.
- Read reservation history and passenger details and display printable tickets. Show booking amounts in rials.
- Create cities and airports with multipart forms and optional images. Create flights and read flight passenger lists through airline pages.

## Features without connected persistence

Permanent traveler records, account deletion, notification settings, and two-factor authentication are interface previews. They must disclose their current limitations and must not display artificial persistence success. Payment information is derived from bookings; bank payment processing is not connected. AI search and recommendations are not implemented.

## Integration requirements

The actual DTOs and routes in `backend/` define API contracts. Normalize case differences at the HTTP boundary. Accept empty successful response bodies. Aggregate flight search pages in the service adapter and keep page components independent of transport response envelopes.

All browser API requests use the application origin. Normal development uses port 5173, with identity and flight services behind the proxy. Additional backend features outside the current screens do not require additional UI.

## Presentation and data

Use the existing blue design tokens, IRANSans fonts, shared form controls, and RTL dialog behavior. Prices are in Iranian rials. The flight form interprets date/time input as Tehran time and sends UTC timestamps. Gender values are `0` and `1`. Do not fabricate missing booking dates, statuses, airline names, or reservation IDs.

## Quality criteria

Run the production build and relevant browser checks after source changes. Verify API integration through real HTTP and isolated persistence. Preserve useful validation, error messages, keyboard interactions, loading states, and mobile layout behavior.

**API-002** — Retrieve history via `GET /api/Bookings`. Omit user and airline IDs from create requests and let the API initialize seat availability.
