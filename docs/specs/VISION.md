# Product vision — AI Flight Booking

**Status:** AI-enabled target vision over the currently implemented booking platform. See [the root README](../../README.md) for executable setup and the implementation snapshot.

## Problem and intended solution

Travelers can search and reserve flights through the existing Persian RTL web application, but must fill structured fields and manually compare options. The next phase adds optional Persian free-text search and a learned preference-aware ranking layer while retaining the existing conventional flow. Generated model text must never invent flight inventory, availability, prices or a completed reservation.

## Current foundation (implemented)

- Vue 3 + TypeScript + Vite + Pinia, responsive Persian/RTL UI; airport selection and Persian calendar.
- FastAPI identity service for registration, phone/password login, account/profile management and administrator user/airline management; newly registered airline accounts require approval.
- ASP.NET Core 9 flight service for flight/city/airport operations, searches and booking records; PostgreSQL shared with identity.
- Booking submission with passenger records, remaining-seat changes and PNR; booking history and printable ticket views.
- **No bank/payment-gateway integration.** Some settings/traveler/account features are UI previews only. No AI search/ranking is deployed.

## Intended new capabilities (not implemented)

1. Local LLM converts a Persian request into validated structured constraints and preferences; no hosted inference API.
2. The flight backend queries its authoritative database and enforces mandatory route/date/availability/price constraints.
3. A separately trained, locally executed flight ranker (provisional LightGBM/LambdaRank) sorts only eligible candidates.
4. The UI presents ranks and preserves the existing explicit user-driven booking flow. Failure of AI must leave conventional search accessible.
5. The team evaluates extraction and ranking against reproducible non-AI baselines; model training-data details remain deferred.

## Actors and boundaries

**Passenger:** register, log in, search with fields or optional Persian text, compare real flights, submit booking, view history/ticket. **Airline representative:** manage permitted flight operations and review passengers. **Administrator:** approve airlines and manage users, locations and system operations. **Local inference runtime:** internal machine boundary, **not** a public actor or a source of business truth. A bank payment processor is **not part of the current application** and should not be portrayed as integrated.

## Delivery strategy

Preserve the deployed logical split (FastAPI identity + ASP.NET Core flights + shared PostgreSQL + Vue frontend). Organize AI behavior as separately testable modules/adapters behind internal API boundaries; **modular API-based** does not imply a mandatory microservice rewrite. New operational services/sidecars are optional deployment choices.

## Success indicators and scope

Target: valid extracted intents; zero forbidden flights in ranked results; Top-1, Hit Rate@K and NDCG@5 comparison with price and weighted-score baselines; unaffected conventional search when AI is offline. Existing sub-two-second conventional-search ambition is not a measured SLA or a blanket AI inference guarantee. Multi-turn chat, explanations, live payment integration, SMS and public hosting are not required for the initial AI work unless explicitly reprioritized.
