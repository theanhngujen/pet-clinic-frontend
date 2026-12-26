# Handle Customer phone numbers as personal data

The staff app uses the phone number to look up a Customer. The mobile app uses it for identity verification and obtains its API tokens through [Customer sign-in](0001-customer-identified-by-phone-number.md).

## Consequences

- Show a phone number where the current user needs it for verification, lookup or Customer contact. The staff lookup API takes the number in a query parameter. Keep that value out of client navigation routes and redact lookup URLs from request diagnostics.
- The API returns numbers in E.164 form. Show a Vietnamese number in its national form, such as `0912 345 678` for `+84912345678`, and any other number in international form. Send the number to the API as the person typed it, because the API normalizes it.
- Use record IDs and correlation IDs in logs and support reports. Keep phone numbers and OTPs out of analytics and crash reports. Use synthetic phone numbers in fixtures and screenshots.
- Data storage and encryption at rest are backend decisions. The clients follow the [REST API contract](0004-rest-api-boundary.md) for phone-number fields.
