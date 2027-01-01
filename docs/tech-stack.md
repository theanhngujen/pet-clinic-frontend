# Tech Stack

The libraries of both clients and what each one is for. The decisions behind them are in [ADR 0003](adr/0003-react-for-staff-flutter-for-customers.md) and [ADR 0004](adr/0004-rest-api-boundary.md).

Versions are those current on 2026-12-26. The lockfile of each client holds the exact ones. Add a library to this page in the change that installs it.

## Staff web

| Library | Version | Used for |
| --- | --- | --- |
| React, React DOM | 19.3 | User interface |
| TypeScript | 6.0 | Strict mode, for configuration files and scripts too. Version 7 waits until `typescript-eslint` supports it. |
| Vite, `@vitejs/plugin-react` | 8.4, 6.4 | Development server and production bundle |
| Ant Design, `@ant-design/icons` | 6.7, 6.3 | Components, forms, icons and the QR code of a Payment Link |
| `@ant-design/cssinjs` | 2.1 | Puts the styles of Ant Design in a layer below the CSS of the app. Keep it on the version Ant Design depends on. |
| Tailwind CSS, `@tailwindcss/vite` | 4.3 | Design tokens, spacing, grids and responsive layouts |
| React Router | 8.5 | Navigation. It needs Node 22.22 or later. |
| axios | 1.23 | Requests to the REST API, with interceptors for the Sign-In |
| Redux Toolkit, React Redux | 2.17, 9.3 | What the API answered and what a person is working on, in slices |
| i18next, `react-i18next` | 27.2, 18.0 | Vietnamese and English |
| `libphonenumber-js` | 1.13 | Showing phone numbers, from its `min` build |
| Day.js | 1.11 | Dates and times, the library Ant Design uses too |

| Development tool | Version | Used for |
| --- | --- | --- |
| Node, npm | 24, 11 | Runtime and packages |
| Vitest, jsdom | 5.1, 29 | Component tests. Later versions of jsdom need a newer Node than 24.13. |
| React Testing Library, `user-event` | 16.3, 14.6 | Rendering screens and acting on them as an employee does |
| `@testing-library/jest-dom` | 8.0 | Assertions on what a screen shows |
| MSW | 3.0 | Stubbing the REST API in Vitest, and in the browser with `npm run dev:mock` |
| Playwright | 1.66 | Browser flows, with the REST API stubbed through `page.route` or against a real backend |
| ESLint, `typescript-eslint`, `eslint-plugin-react-hooks` | 10, 8, 7 | Lint rules, including those that need types |
| `openapi-typescript` | 7.13 | Types generated from `contracts/openapi.json`. It names TypeScript 5 as its peer, so `package.json` overrides that. It gets no more updates, and runs on the contract of this project only. |
| `jiti` | 2.7 | Lets ESLint read its configuration in TypeScript |
| Prettier | 3.10 | Formatting |

Day.js is installed with the first screen that shows a date.

### Rules of use

- **Design tokens.** Define the colors, fonts and sizes of the staff web app in `src/global.css`, in the `@theme` block of Tailwind. The theme of Ant Design reads them from there, so no value is written twice. It needs real values rather than `var()`, because it computes the colors of hovered, pressed and disabled controls from them.
- **Look of one component.** Change it in a CSS file of its own in `src/assets/styles`, such as `button.css` or `card.css`. These files win over Ant Design without `!important`.
- **Forms.** Use the Form of Ant Design. Show a field error of the API on its field with `setFields`.
- **Dates and times.** Show every moment in Vietnamese time (`Asia/Ho_Chi_Minh`), whatever the time zone of the computer. A field of the format `date-time-local`, such as the start of an Appointment, has no offset and is already in that time, so show it unchanged and send it without one.
- **Bank transfers.** While the QR code of a Payment Link is on screen, read the Invoice again every 3 seconds. The backend cannot push a change to the web.
- **Size of the bundle.** Load each feature of the menu when it is opened, with the `lazy` routes of React Router. This starts with the feature after Customer lookup.
- **Errors.** Show the `X-Correlation-Id` of a failed request, so that support can find it in the logs of the backend.

### Supported browsers

Chrome and Edge in their current version, on computers with Windows 10 or later and on the tablets of Veterinarians. Vite and Tailwind need at least version 111. Windows 7 and 8.1 stop at Chrome 109, so the app does not support them. Screens stay readable on a phone, without a promise that every task works there.

### Updates

Dependabot opens a pull request at once for a security fix, and one a month for all minor and patch versions together. Update major versions and `@ant-design/cssinjs` by hand.

### Left out

| Not used | Reason |
| --- | --- |
| RTK Query | It hides the path of a request in a library and in generated code, see [ADR 0004](adr/0004-rest-api-boundary.md#contract). |
| Biome, Oxlint | Both would allow TypeScript 7 now. Oxlint covers all but two of the 61 rules of `typescript-eslint` that need types. The gain is speed, and the type check and the linter take seconds here. |
| TanStack Query, Zustand | One Redux store drops the Sign-In, the answers of the API and the drafts together when another person signs in. |
| Sass | CSS has variables and nesting itself, and Tailwind 4 is not designed to be used with Sass. |
| Style Dictionary | It would generate tokens for several platforms from one file. This repository has one platform. |
| React Hook Form, Zod | The Form of Ant Design covers validation and the errors of the API. |
| `eslint-plugin-jsx-a11y` | It does not support ESLint 10 yet. Tests find elements by role and label instead. |
| A monorepo tool | Each client has its own repository. |
| An error tracking service | None in the first release. Error reports could carry phone numbers, see [ADR 0005](adr/0005-customer-phone-number-handling.md). |
| A chart library | Chosen with the reports for Admins. |

## Customer mobile

Work on this client starts after the staff web app, in [a repository of its own](adr/0003-react-for-staff-flutter-for-customers.md). This section moves there then. The packages below resolve together on Flutter 3.50.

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
| `swagger_parser` | 2.5 | Dart client generated from the OpenAPI document |
| `flutter_test`, `mocktail` | with Flutter, 1.0 | Tests of widgets |
| Maestro | 2.14 | Tests of the main flows on an emulator or a device |
| `flutter_lints` | 6.0 | Lint rules |

`swagger_parser` reads a Customer without a name correctly since the backend [marks required and nullable fields](adr/0004-rest-api-boundary.md#contract).
