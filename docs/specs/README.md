# Flight Booking — specification index

Status: proposed AI-enabled revision (2026-12-20). These documents describe **target behavior**, not a claim that the current repository implements AI.

## Authority and scope

1. The updated project proposal (`N.docx`) and the subsequent team decisions determine the AI-enabled scope.
2. The supplementary training/inference plan describes the provisional ranking approach. Dataset selection and preprocessing are **deferred**.
3. The earlier Vision and SRS provide background for the existing booking workflow but are superseded where inconsistent with this revision.
4. Implementation details marked **proposed** require team validation and do not silently become fixed requirements.

## Documents

- [Vision](VISION.md): product purpose, actors, boundaries, priorities.
- [SRS](SRS.md): functional/nonfunctional requirements and acceptance criteria.
- [Architecture](ARCHITECTURE.md): modular API-based deployment, service boundaries, integration.
- [AI specification](AI_SPEC.md): local Persian understanding, flight ranking, safeguards and evaluation.
- [Interfaces and schemas](INTERFACES.md): versioned proposed API and JSON contracts.
- [Verification plan](VERIFICATION.md): tests, baselines, traceability, open decisions.

## Current decisions

- No externally hosted LLM API or paid/cloud inference dependency. Model inference runs locally or within team-controlled infrastructure; an **internal HTTP interface** remains acceptable.
- Modular, API-based architecture, rather than a microservice deployment mandate.
- Keep the existing .NET/Vue/PostgreSQL booking solution and integrate AI without allowing the AI layer to modify bookings/payments.
- Training data details and final ranking dataset are not locked down yet; do not treat AirDialogue as irrevocably selected.

## Repository integration notes

At documentation drafting time, the repository contains `Backend_Asp.net/FlightBooking.API`, `Application`, `Domain`, `Data`, and Vue-related code, including `SearchFlightDto` with `SourceId`, `DestinationId`, `DepartureDate`, optional airline, time and price filters, and `FlightDto` with price, departure/arrival, and seat availability. The proposed AI contract is an adapter boundary, **not** a claim that the existing DTOs already expose these fields/endpoints. Validate against code before implementation.
