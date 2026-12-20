# Page and component map

Page folders below are relative to `Front/src/pages/`.

| Route                            | Page folder          | Responsibility                             |
| -------------------------------- | -------------------- | ------------------------------------------ |
| `/`                              | `home/`              | Search entry point                         |
| `/flights`                       | `flights/`           | Results, sorting, and flight dialog        |
| `/flights/:id`                   | `flight-detail/`     | Details and travel conditions              |
| `/booking/:id`                   | `booking/`           | Passenger entry and reservation submission |
| `/booking/success`               | `booking-success/`   | Receipt and printable ticket               |
| `/login`                         | `login/`             | Phone/password authentication              |
| `/signup`                        | `signup/`            | Customer registration                      |
| `/signup/airline`                | `airline-signup/`    | Airline registration                       |
| `/account/profile`               | `profile/`           | Profile, avatar, and password management   |
| `/account/bookings`              | `bookings/`          | Reservation history and ticket retrieval   |
| `/account/payments`              | `payments/`          | Booking amounts                            |
| `/account/travelers`             | `travelers/`         | Permanent traveler interface preview       |
| `/account/settings`              | `settings/`          | Settings interface preview                 |
| `/account/delete`                | `delete-account/`    | Account deletion interface preview         |
| `/manage/cities/new`             | `create-city/`       | Administrator city form                    |
| `/manage/airports/new`           | `create-airport/`    | Administrator airport form                 |
| `/manage/flights/new`            | `create-flight/`     | Airline flight form                        |
| `/manage/flights/:id/passengers` | `flight-passengers/` | Flight passenger list                      |

## Shared building blocks

- `layouts/`: public header/footer, account navigation, and authentication layout.
- `components/ui/`: reusable UI primitives with local RTL and accessibility configuration.
- `components/shared/`: labeled inputs, selects, Persian calendar, feedback, async state, image uploads, and passenger table.
- `components/flights/`: search form, flight cards, route information, and booking steps.
- `components/auth/RegistrationForm.vue`: shared registration form with customer and airline field differences.
- `composables/useBookings.ts`: shared booking-list behavior; `useTask.ts`: request progress, error, and success state.

Keep private components in their page's `components/` or `modals/` directory. Avoid copying shared logic into unrelated pages. Compatibility route aliases are defined centrally in `src/router/index.ts`.
