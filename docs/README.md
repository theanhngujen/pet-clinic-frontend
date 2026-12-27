# Pet Health Frontend Documentation

This repository holds the staff web app of the Pet Health System, written in React. The Customer mobile app will use Flutter and get a repository of its own. Both integrate with the REST API maintained in the [backend repository](https://github.com/theanhngujen/pet-clinic-backend).

## Applications

| Application | State |
| --- | --- |
| [Staff web app](../apps/staff-web/README.md) | Sign-in, the application shell and Customer lookup |
| Customer mobile app | Not started. Its repository will be `pet-clinic-mobile`. |

## User interface

See the [UI specifications](ui/README.md) for screen layouts, navigation, states and acceptance criteria.

## Tech stack

See the [tech stack](tech-stack.md) for the libraries of both clients, their versions and what each one is for.

## Folder structure

See the [folder structure](folder-structure.md) for where each kind of file goes.

## Architecture decisions

| ADR | Frontend scope |
| --- | --- |
| [0001 · Customer identity by phone number](adr/0001-customer-identified-by-phone-number.md) | Staff lookup, Customer Account linking and phone verification |
| [0002 · Bank transfers through PayOS](adr/0002-bank-transfers-through-payos-only.md) | Payment methods, checkout confirmation and Refund workflows |
| [0003 · React for staff and Flutter for Customers](adr/0003-react-for-staff-flutter-for-customers.md) | Applications, roles and languages |
| [0004 · REST API boundary](adr/0004-rest-api-boundary.md) | Contract discovery, Sign-In and API errors |
| [0005 · Customer phone numbers in clients](adr/0005-customer-phone-number-handling.md) | Access, display and handling of Customer phone numbers |
| [0006 · Client environments and independent releases](adr/0006-client-environments-and-releases.md) | Staff web hosting, staging isolation, mobile flavors and API compatibility across releases |

## Working on the project

- Use the [Glossary](../GLOSSARY.md) for domain terms and role names.
- For screen flows, API integration and feature decisions, read the relevant ADRs using the [domain guide](agents/domain.md).
- For GitHub Issues and Wayfinding, see the [issue tracker guide](agents/issue-tracker.md) and [triage labels](agents/triage-labels.md).

The API contract is in `contracts/openapi.json`. Documents about the mobile app stay here until its repository exists.
