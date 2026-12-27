# React for staff and Flutter for Customers

The frontend monorepo covers two client applications for the Pet Health System. Each client integrates with the same [REST API](0004-rest-api-boundary.md).

| Client | Stack | Audience |
| --- | --- | --- |
| Staff web app | React single-page application with TypeScript strict mode | Admins, Veterinarians and Customer Service Staff |
| Customer mobile app | Flutter, released on Android first and on iOS later | Customers |

Build the staff web app first: the application shell and staff sign-in, then Customer lookup, then the front desk path of Pet, Appointment, check-in, Visit and Invoice. The Customer mobile app follows.

Keep the production clients in `apps/staff-web` and `apps/customer-mobile`, each with its own build configuration and lockfile. Keep the interactive lookup prototype in `prototypes/customer-lookup`.

Use React Router for staff web navigation, including browser history between lookup and profile screens. Use `go_router` for Customer mobile navigation, including transitions between sign-in and screens that require a signed-in Customer.

Both clients offer Vietnamese and English, and start in Vietnamese. Use the English names in the [Glossary](../../GLOSSARY.md) for domain concepts in code and align request and response names with the API contract.

Keep translations with their client. Use `react-i18next` on the web and apply the selected locale to Ant Design as well. Use Flutter's `gen_l10n` with ARB files on mobile.

Use `flutter pub` for the Customer app and commit `pubspec.lock`. Verify Customer phone sign-in as the first end-to-end flow of the mobile app. Automated tests in the test environment use a Firebase test phone number and fixed verification code and verify that the backend issues its tokens. Before the first release on a platform, complete sign-in with a real SMS on a device of that platform.

iOS waits because TestFlight needs a paid Apple Developer account and the SMS check needs an iPhone. Until then CI builds the iOS app without signing it, so that the shared code keeps compiling for iOS.

Use npm for the staff web app, commit `package-lock.json` and install dependencies with `npm ci` in CI. Use Vite for the development server and production bundle. Run `tsc --noEmit` before `vite build` so type errors fail the build.

Use Ant Design for staff web components, forms included, and configure their colors and sizing through its theme. Use Tailwind CSS for spacing, grids and responsive layouts. The Customer mobile app uses Material 3.

The [tech stack](../tech-stack.md) lists every library with its version, and those left out with the reason.

## UI testing

Use Vitest and React Testing Library for web component tests. Cover recovery after an uncertain save, including draft retention and a lookup when the employee rechecks the number. Use Playwright for browser flows such as opening a Customer profile and returning to the previous lookup result with browser Back. Stub responses at the REST boundary in both, with MSW in Vitest and `page.route` in Playwright, so that the real components and their outgoing requests stay under test.

Use `flutter_test` for widget states such as verification in progress and an invalid code. Use `integration_test` for phone sign-in on Android, and on iOS once its release is prepared, including receipt of the backend tokens.

## Pull request checks

Use GitHub Actions to check affected clients before merge. For staff web changes, run the TypeScript check, Vitest, the Vite build and the main Playwright flow. For mobile changes, run `flutter analyze`, widget tests and an unsigned iOS build on a macOS runner. A change to `contracts/openapi.json` triggers checks for both clients.

Require the Android sign-in integration test, and the iOS one once its release is prepared, before merging changes that can affect the Sign-In of Customers, including sign-in, token handling, post-sign-in navigation and the relevant API contract. Copy-only changes can skip them.
