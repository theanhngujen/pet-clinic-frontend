# Domain Docs

Read the [Glossary](../../GLOSSARY.md) before naming domain concepts in a route, component, issue, test or design. Use the defined English terms in code and apply the client's language when writing UI copy.

## Decisions by task

| When working on | Read |
| --- | --- |
| Staff sign-in, refresh, sign-out or the staff web shell | [ADR 0004](../adr/0004-rest-api-boundary.md) and the [sign-in UI spec](../ui/staff-sign-in.md) |
| Customer sign-in, Customer lookup or account linking | [ADR 0001](../adr/0001-customer-identified-by-phone-number.md) and [ADR 0005](../adr/0005-customer-phone-number-handling.md) |
| Invoice, checkout, payment status or Refund | [ADR 0002](../adr/0002-bank-transfers-through-payos-only.md) |
| Client scope, roles or localization | [ADR 0003](../adr/0003-react-for-staff-flutter-for-customers.md) |
| Adding, upgrading or replacing a library | [Tech stack](../tech-stack.md) |
| API calls, permissions, forms or error states | [ADR 0004](../adr/0004-rest-api-boundary.md) and the OpenAPI served by the target backend |

Both clients share one domain glossary. The original is `GLOSSARY.md` in the [backend repository](https://github.com/theanhngujen/pet-clinic-backend), and the file here is a copy of it. Change a term in the backend first, then copy the file together with the update of `contracts/openapi.json`. For a term missing from it, resolve the meaning against the relevant ADR and API contract before introducing a new name. If a proposed change conflicts with an ADR, cite the decision and surface the conflict for resolution.
