# Customer identity uses a phone number

Customer Service Staff can create a Customer record with a name and phone number when someone calls or walks into a Clinic. The record can exist before the person signs in to the mobile app. Phone numbers identify Customers across the Clinic chain.

In the Flutter app, the Customer verifies their number with Firebase Phone Auth using an OTP. The app exchanges the Firebase ID token with the Pet Health API. On first sign-in, the API links the Customer Account to the existing Customer with that verified number, or creates a Customer when the number is new. The Customer's Pets and Visit history remain associated with the same Customer record. See the [REST API boundary](0004-rest-api-boundary.md) for the exchange.

## Consequences

- Use `GET /api/v1/customers?phoneNumber=<number>` to look up a Customer and `POST /api/v1/customers` to create one. The API grants lookup to Admins and Customer Service Staff, and creation to Customer Service Staff only. The Customer can exist before signing in.
- The mobile app guides Customers through phone verification. A change to a Customer's phone number goes through Customer Service Staff.
- Firebase sends real SMS only on its pay-as-you-go plan and bills each one. On 2026-12-26 the price for Vietnam was 0.13 USD, with the first ten SMS of a day free. A Customer seldom needs a new code, because their Sign-In lasts 30 days from its last use. Set a budget alert and allow SMS to Vietnamese numbers only.
- Use [Customer and Customer Account](../../GLOSSARY.md#people) for the two concepts in screens, code and acceptance criteria.

## Considered options

- Email or username as the primary Customer identity would leave front-desk staff without a usable identifier for many walk-ins.
- Local SMS providers and Zalo ZNS need a registered brand name and an integration of our own. The MVP uses Firebase Phone Auth for the mobile flow, although it bills per message too.
