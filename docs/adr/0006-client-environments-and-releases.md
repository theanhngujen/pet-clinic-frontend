# Client environments and independent releases

Both clients explicitly select a local, staging or production configuration at build time. Local is for development. Staging uses a separate API, sample data and a dedicated Firebase project so CI can exercise phone sign-in through the backend's own Sign-In. Production connects to the live clinic system.

Use Flutter flavors with distinct Android application IDs and iOS bundle identifiers for staging and production. Name the staging app **Pet Health Staging** so testers can install it alongside the production app and keep their Sign-Ins separate.

Release the staff web and Customer mobile apps independently so a web fix can reach staff while a mobile release awaits review. The backend must preserve compatibility with mobile versions still in use. Each client release can be traced to the OpenAPI snapshot it was tested against.

## When paid services start

Build both clients to the standard of a product in daily use. Pay for the virtual machine, the domain, real SMS and the Apple Developer account only once a clinic has agreed to use the system. Until then there is no staging, and the choice of hosting, reverse proxy and error tracking stays open.

## Staff web deployment

In staging and production, a reverse proxy on the backend's virtual machine serves the web build and forwards `/api` to the backend, so both share one origin. Serve `index.html` for React Router routes so signed-in staff can open or reload a Customer profile URL directly. The proxy configuration lives in the backend repository beside its `docker-compose.yml`, and this repository delivers the web build. The virtual machine and the domain are needed only for staging.

One origin is needed because the backend keeps the staff refresh token in a `SameSite=Strict` cookie and has no CORS configuration. The object storage is a separate origin: its bucket needs a CORS rule that allows `GET` and `PUT` with the `Content-Type` header from the staff web origin, for photos.

After a web change passes CI and merges, GitHub Actions deploys it to staging automatically. For production, an operator selects the exact commit verified on staging. GitHub Actions builds that commit with production configuration and deploys it.

## Customer mobile testing

Distribute Pet Health Staging through Google Play Internal Testing on Android, and through TestFlight once the iOS release is prepared. Before the first production release on a platform, verify real SMS sign-in on a device of that platform and record the result against the mobile build number and staging backend version.

## Payments in staging

PayOS has no sandbox, and a Payment Link made with real keys takes real money. Staging therefore runs against a fake PayOS, which the backend reaches through its `PHSMS_PAYOS_BASE_URL` setting and which confirms transfers at the backend's webhook. Before the first production release, pay one Invoice of a small amount with a real transfer.

## Considered options

- Firebase Hosting forwarding `/api` to the backend: its rewrites reach only Cloud Functions and Cloud Run, and only a cookie named `__session` passes through.
- Firebase Hosting on a custom domain with the API on a sibling subdomain: this works with the cookie, but the backend would have to add CORS with credentials.
