# Tech Stack

The libraries of both clients and what each one is for. The decisions behind them are in [ADR 0003](adr/0003-react-for-staff-flutter-for-customers.md) and [ADR 0004](adr/0004-rest-api-boundary.md).

Versions are those current on 2026-12-26. The lockfile of each client holds the exact ones. Add a library to this page in the change that installs it.

## Staff web

| Library | Version | Used for |
| --- | --- | --- |
| React, React DOM | 19.3 | User interface |
| TypeScript | 6.0 | Strict mode. Version 7 waits until `typescript-eslint` supports it. |
| Vite, `@vitejs/plugin-react` | 8.4, 6.4 | Development server and production bundle |
| Ant Design, `@ant-design/icons` | 6.7, 6.3 | Components, forms, icons and the QR code of a Payment Link |
| `@ant-design/cssinjs` | 2.1 | Puts the styles of Ant Design in a layer below the utilities of Tailwind. Keep it on the version Ant Design depends on. |
| Tailwind CSS, `@tailwindcss/vite` | 4.3 | Spacing, grids and responsive layouts |
| React Router | 8.5 | Navigation. It needs Node 22.22 or later. |
| Redux Toolkit, React Redux | 2.17, 9.3 | API access and cache through RTK Query |
| `@rtk-query/codegen-openapi` | 2.2 | Types, endpoints and hooks generated from `contracts/openapi.json` |
| i18next, `react-i18next` | 27.2, 18.0 | Vietnamese and English |
| `libphonenumber-js` | 1.13 | Showing phone numbers, from its `min` build |
| Day.js | 1.11 | Dates and times, the library Ant Design uses too |

| Development tool | Version | Used for |
| --- | --- | --- |
| Node, npm | 24, 11 | Runtime and packages |
| Vitest, jsdom | 5.1, 29 | Component tests. Later versions of jsdom need a newer Node than 24.13. |
| React Testing Library, `user-event` | 16.3, 14.6 | Rendering screens and acting on them as an employee does |
| `@testing-library/jest-dom` | 8.0 | Assertions on what a screen shows |
| MSW | 3.0 | Stubbing the REST API in Vitest |
| Playwright | 1.66 | Browser flows, with the REST API stubbed through `page.route` |
| ESLint, `typescript-eslint`, `eslint-plugin-react-hooks` | 10, 8, 7 | Lint rules, including those that need types |
| Prettier | 3.10 | Formatting |

Day.js and `libphonenumber-js` are installed with the first screen that shows a date or a phone number.

### Rules of use

- **Forms.** Use the Form of Ant Design. Show a field error of the API on its field with `setFields`.
- **Dates and times.** Show every moment in Vietnamese time (`Asia/Ho_Chi_Minh`), whatever the time zone of the computer. A field of the format `date-time-local`, such as the start of an Appointment, has no offset and is already in that time, so show it unchanged and send it without one.
- **Errors.** Show the `X-Correlation-Id` of a failed request, so that support can find it in the logs of the backend.

### Left out

| Not used | Reason |
| --- | --- |
| `openapi-typescript` | It generates types only, so 127 operations would need endpoints written by hand. It accepts TypeScript 5 only. |
| Biome | It would allow TypeScript 7 now, but the lint rules of `typescript-eslint` that need types are kept instead. |
| React Hook Form, Zod | The Form of Ant Design covers validation and the errors of the API. |
| `eslint-plugin-jsx-a11y` | It does not support ESLint 10 yet. Tests find elements by role and label instead. |
| A monorepo tool | Each client has its own build and lockfile. |
| An error tracking service | None in the first release. Error reports could carry phone numbers, see [ADR 0005](adr/0005-customer-phone-number-handling.md). |
| A chart library | Chosen with the reports for Admins. |

## Customer mobile

Work on this client starts after the staff web app. The packages below resolve together on Flutter 3.50.

| Package | Version | Used for |
| --- | --- | --- |
| Flutter, Dart | 3.50, 3.14 | User interface in Material 3 |
| `go_router` | 18.2 | Navigation |
| `dio` | 5.11 | HTTP requests |
| `flutter_riverpod` | 3.5 | Loading, data and error states |
| `gen_l10n`, `intl` | with Flutter | Vietnamese and English from ARB files |
| `flutter_secure_storage` | 11.2 | The refresh token |
| `firebase_core`, `firebase_auth` | 5.3, 7.2 | Phone verification |
| `firebase_messaging` | 17.2 | Push notifications |
| `app_links`, `url_launcher` | 7.2, 6.3 | Opening the PayOS checkout page and returning from it |
| `image_picker` | 1.2 | Photos of Pets |
| `flutter_test`, `integration_test`, `mocktail` | with Flutter, 1.0 | Tests |
| `flutter_lints` | 6.0 | Lint rules |

The generator of the Dart client is still open. `swagger_parser` 2.5 was tried on the OpenAPI document of 2026-12-25: a Customer without a name made the generated code fail, because the document does not mark `name` as nullable. Try it again when this client starts, on a document that [marks required and nullable fields](adr/0004-rest-api-boundary.md#contract).
