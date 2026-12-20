# Frontend documentation

The application is a Vue 3 SPA connected to the identity and flight services in `backend/`. The active scope is the implemented booking interface and its API integration. Additional backend endpoints do not automatically require new frontend screens.

| Document                        | Purpose                                                   |
| ------------------------------- | --------------------------------------------------------- |
| [Requirements](requirements.md) | Implemented behavior and explicitly unconnected features  |
| [Page map](pages.md)            | Routes, page folders, and shared components               |
| [Architecture](architecture.md) | Application structure, state, dates, and request handling |
| [Integration](integration.md)   | Actual backend contracts, proxies, and real-service tests |
| [Tasks](tasks.md)               | Completed work and validation limits                      |
| [Change log](changes.md)        | Changes and verification evidence                         |

Read this index, the task list, and relevant contracts before changing frontend code. Keep page-specific components, dialogs, and logic beside their page. Put reusable components in `src/components` and API requests in `src/services`.

Do not substitute mock APIs into the running application. Controlled responses belong only in regression tests. A real-service test must use actual HTTP APIs and persistence. Keep loading, failure, empty, and success states accurate; do not report a successful save for an unconnected feature.

Update relevant documentation with code changes and mark work complete only after its acceptance criteria have been checked. See [agent.md](../../agent.md) for repository conventions.

## Planning archive

[Proposal requirements](proposal-requirements.md) and [proposal tasks](proposal-tasks.md) are planning references. They are not evidence that their proposed features have been implemented.
