# Vision — AI-enabled Flight Booking

**Status:** Proposed revision; replaces the legacy vision for the AI-enabled release.

## Problem and opportunity

Conventional flight search requires users to manually specify many filters and then compare options. Persian-language requests often express both mandatory constraints (route/date/price ceiling) and soft preferences (morning departure, low price priority). The system should turn these requests into validated search parameters and present relevant existing flights in a useful order, while preserving the conventional booking flow.

## Product vision

A responsive web application where passengers search, compare, reserve, and obtain electronic airline tickets, optionally by describing a trip in natural Persian. A locally deployed language model extracts intent; a separately trained ranking model orders valid flights by preference fit. No AI component invents inventory or confirms transactions.

## Actors

- **Passenger:** registers/logs in, searches conventionally or in Persian, compares ranked flights, books, makes simulated payment, views ticket/history.
- **Airline representative:** manages permitted flights, prices, capacity and passenger lists.
- **Administrator:** manages users/roles, airline organizations, cities/airports, and oversees the platform.
- **Payment gateway/simulator:** confirms a transaction through the conventional booking path.

## In scope

- Authentication, role-based access, flight administration/search, booking and capacity updates, simulated payment and electronic ticketing.
- Conventional structured search remains available independently of AI.
- Persian free-text-to-validated-intent conversion using **locally operated inference**.
- Hard-constraint filtering against actual flight inventory before learned ranking.
- Independently trained flight-ranking model; presentation of ranked flight candidates.
- AI extraction and ranking evaluation, including comparison against non-ML baselines.
- API-based modular integration with existing .NET backend and Vue frontend.

## Out of scope / optional

- No external LLM inference API calls; no dependency on a third-party hosted LLM.
- No autonomous ticket purchase, price fabrication, or guaranteed suitability claims.
- Multi-turn request refinement, explanations of rankings, SMS, and public production hosting remain optional enhancements.
- Training dataset selection and construction are postponed as a separate workstream.

## Success indicators

- Valid Persian requests produce correctly typed and validated search parameters.
- Only inventory-backed flights satisfying hard filters appear in AI results.
- Ranking evaluation reports Top-1, Hit Rate@K and NDCG@5 alongside price-only and weighted-score baselines.
- Standard booking remains functional when the AI component is unavailable.
- Search and AI latency are reported separately; the legacy <2-second standard-search target is **not assumed** to apply to local-LLM end-to-end search without measurement.

## Prioritization

**Must:** legacy core booking capabilities; conventional search; Persian extraction; hard-filter validation; learned ranking; evaluation; local inference. **Should:** graceful AI fallback, logging/monitoring with data minimization. **Could:** conversational refinement, ranking explanations, SMS, public deployment.
