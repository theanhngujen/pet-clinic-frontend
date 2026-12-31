# Clients integrate through the Pet Health REST API

The React and Flutter clients each have [their own repository](0003-react-for-staff-flutter-for-customers.md). The separate Pet Health System backend owns authentication, permissions, persistence, business rules and provider callbacks. Both clients use the same versioned REST API.

## Contract

Use the OpenAPI document served at `GET /v3/api-docs` by the backend version the client targets. Application paths start with `/api/v1`. Verify the relevant endpoint, schema and error responses before binding a screen to the API.

Commit a snapshot of the target backend's OpenAPI document at `contracts/openapi.json` in the repository of each client. Update it through a pull request and generate the types or the client code again in that change. Regular builds use the committed contract. The mobile app generates its Dart client from its own snapshot. Each client owns its presentation and localized error messages.

Commit the generated code alongside contract updates. Pin the generator versions and have CI generate the code again and fail if the output differs from the committed files.

The document must mark which fields are required and which may be null, and give every operation a name that does not change when another endpoint is added. The backend does so since its [pull request 99](https://github.com/theanhngujen/pet-clinic-backend/pull/99), which the first snapshot includes.

The staff web app sends every request with axios and keeps the answers in slices of Redux Toolkit, filled by `createAsyncThunk`:

- `openapi-typescript` generates the types from the snapshot. Never edit the generated file. Write an API function by hand, in one module for each area, only when a screen needs it.
- Interceptors add the access token, refresh it once after a 401 and give every failure one form. They show no messages and do not navigate.
- Each area has one slice. A request is not started, loading, done with its data, or failed with its error. An answer counts only if it belongs to the latest request of its kind.
- Nothing is cached. A screen loads its data each time it opens, and uses the record that the API returns after a save.
- When the person changes or leaves, the store empties every slice but the Sign-In in one place.
- `createAsyncThunk` puts its arguments and errors into Redux actions. Signing in is therefore an ordinary thunk that keeps the credentials out of them, and a thunk rejects with the API error only, never with the error of axios, which holds the request.

This replaces RTK Query with generated hooks, which the app used until 2026-12-31. With axios the path of a request is explicit, readable and under the control of the app. The price is more code for each operation, and no cache or automatic reload.

Use Dio for HTTP requests in the Customer mobile app and Riverpod to expose loading, data and error states to screens. Apply the client retry rules below to mobile requests.

## Sign-In

| Client | Sign in | Refresh | Sign out |
| --- | --- | --- | --- |
| Staff web app | `POST /api/v1/auth/staff/sign-in` with `username` and `password` | `POST /api/v1/auth/staff/refresh` without a body | `POST /api/v1/auth/staff/sign-out` without a body |
| Customer mobile app | `POST /api/v1/auth/customers/sign-in` with `idToken` from Firebase Phone Auth | `POST /api/v1/auth/customers/refresh` with `refreshToken` | `POST /api/v1/auth/customers/sign-out` with `refreshToken` |

Sign-in returns `accessToken`, `tokenType` and `expiresIn` in seconds. Protected requests use `Authorization: Bearer <accessToken>`. Use the role and Clinic scope established by the API when deciding which actions to show. Staff web reads them from `GET /api/v1/staff/me`.

An access token lasts 15 minutes. A refresh token lasts 30 days from its last use and is replaced on every use. The backend's ADR 0006 explains the design.

- The staff web app keeps the access token in memory only. Its refresh token is an `HttpOnly`, `SameSite=Strict` cookie that scripts cannot read. After a page reload the app refreshes to get a new access token.
- The mobile app receives `refreshToken` in the response body and keeps the newest one in the device's secure storage.
- When a protected request answers 401 `unauthenticated`, refresh once and send the request again. The API refused it before applying it, so this is also safe for a state-changing request. Requests that fail together share one refresh.
- Send the person to sign-in when the refresh answers `invalid-refresh-token`. When the refresh fails on the connection, they stay signed in and see a connection error with a retry.

## Client behavior

- The staff web app calls the API by relative path on its own origin, as set out in [client environments](0006-client-environments-and-releases.md). In local development, Vite proxies `/api` to the backend. The mobile app keeps the API base URL in its environment configuration.
- Map API problem details using the HTTP status and machine-readable `code`. Use localized UI messages. Keep `X-Correlation-Id` when the response makes it available for support diagnostics.
- For edits whose API request carries a `version`, submit the version the user last read. On `concurrent-modification`, fetch the latest record and let the user review it before submitting again.
- For state changes such as booking or payment, use the API response and subsequent reads as the basis for the UI state.
- In the first release, both clients require connectivity to continue workflows. If the connection drops after a booking request, show that its outcome is unknown and check the server state after reconnection before displaying a result.
- Automatically retry a state-changing request only when the API guarantees that repeating it cannot apply the change twice. If a lookup cannot establish the outcome of a booking, keep the outcome unconfirmed.
