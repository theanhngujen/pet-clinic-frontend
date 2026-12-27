# React for staff and Flutter for Customers

The Pet Health System has two client applications, each in a repository of its own. Both integrate with the same [REST API](0004-rest-api-boundary.md).

| Client | Stack | Audience | Repository |
| --- | --- | --- | --- |
| Staff web app | React single-page application with TypeScript strict mode | Admins, Veterinarians and Customer Service Staff | This one, `pet-clinic-frontend` |
| Customer mobile app | Flutter, released on Android first and on iOS later | Customers | `pet-clinic-mobile`, not created yet |

Build the staff web app first: the application shell and staff sign-in, then Customer lookup, then the front desk path of Pet, Appointment, check-in, Visit and Invoice. The Customer mobile app follows.

The staff web app is the only application of this repository, so it belongs at the root. The [folder structure](../folder-structure.md) says where its files go. Create `pet-clinic-mobile` when work on the mobile app starts, and make it public, because GitHub builds public repositories on macOS for free. It gets its own copy of the OpenAPI snapshot and the Glossary. The parts of these documents about the mobile app move there then.

Write the staff web app in TypeScript only, configuration files and scripts included. The interactive prototype of Customer lookup is removed, since the app has the screen itself.

Use React Router for staff web navigation, including browser history between lookup and profile screens. Use `go_router` for Customer mobile navigation, including transitions between sign-in and screens that require a signed-in Customer.

Both clients offer Vietnamese and English, and start in Vietnamese. Use the English names in the [Glossary](../../GLOSSARY.md) for domain concepts in code and align request and response names with the API contract.

Keep translations with their client. Use `react-i18next` on the web and apply the selected locale to Ant Design as well. Use Flutter's `gen_l10n` with ARB files on mobile.

Use `flutter pub` for the Customer app and commit `pubspec.lock`. Verify Customer phone sign-in as the first end-to-end flow of the mobile app. Automated tests in the test environment use a Firebase test phone number and fixed verification code and verify that the backend issues its tokens. Before the first release on a platform, complete sign-in with a real SMS on a device of that platform.

iOS waits because TestFlight needs a paid Apple Developer account and the SMS check needs an iPhone. Until then CI builds the iOS app without signing it, so that the shared code keeps compiling for iOS.

Use npm for the staff web app, commit `package-lock.json` and install dependencies with `npm ci` in CI. Use Vite for the development server and production bundle. Run `tsc --noEmit` before `vite build` so type errors fail the build.

Use Ant Design for staff web components, forms included. Define the design tokens in `src/global.css`, where both Tailwind CSS and the theme of Ant Design read them, and change the look of a single component in a CSS file of its own in `src/assets/styles`. Use Tailwind CSS for spacing, grids and responsive layouts. The Customer mobile app uses Material 3 and defines its own tokens.

The [tech stack](../tech-stack.md) lists every library with its version, those left out with the reason, and the supported browsers.

## UI testing

Use Vitest and React Testing Library for web component tests. Cover recovery after an uncertain save, including draft retention and a lookup when the employee rechecks the number. Use Playwright for browser flows such as opening a Customer profile and returning to the previous lookup result with browser Back. Stub responses at the REST boundary in both, with MSW in Vitest and `page.route` in Playwright, so that the real components and their outgoing requests stay under test.

Stubbed answers do not show whether the backend still behaves as the app expects. So CI also runs browser flows against the real backend, which it builds from the backend repository with generated secrets. It does so when `contracts/openapi.json` changes, and on request before a release.

Use `flutter_test` for widget states such as verification in progress and an invalid code. Use Maestro for phone sign-in and the other main flows on Android, and on iOS once its release is prepared. Its flows act on the screen and do not depend on Flutter.

## Pull request checks

Each repository checks its client with GitHub Actions before merge. For staff web changes, run the TypeScript check, Vitest, the Vite build and the main Playwright flow. For mobile changes, run `flutter analyze`, widget tests and an unsigned iOS build on a macOS runner. A change to `contracts/openapi.json` triggers the same checks.

Require the Android sign-in flow in Maestro, and the iOS one once its release is prepared, before merging changes that can affect the Sign-In of Customers, including sign-in, token handling, post-sign-in navigation and the relevant API contract. Copy-only changes can skip them.

## Considered options

React Native for the Customer mobile app would leave one language for both clients and reuse the generated API client. The screens and the way a Sign-In is kept would still be written twice, so the gain is small. Flutter stays.

A later rewrite in React Native cannot share screens with the Flutter app. What carries over is kept outside the framework: Material 3 as the design system, the UI specifications, and the Maestro flows, which run on either app.
