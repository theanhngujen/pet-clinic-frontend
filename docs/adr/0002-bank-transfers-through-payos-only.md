# Bank transfers go through PayOS

The system supports cash and bank transfer. Bank transfers use PayOS whether a Customer scans a QR code at the front desk or pays from the mobile app. The backend confirms transfers from PayOS webhooks and exposes the resulting Invoice state to clients.

## Consequences

- An Appointment can be booked without a deposit. An Invoice is settled with one Payment Method.
- Customer Service Staff can record cash payment at the front desk. For a bank transfer, show the QR code or checkout page of the Payment Link supplied by the API. Show the Invoice as Unpaid until the API reports it Paid. After a checkout redirect, reload its state from the API.
- A paid Invoice is immutable and a Visit has exactly one Invoice. The only correction after payment is a Refund of the full amount, with its reason and method. Staff return the funds outside the system.
- A refunded Visit is not invoiced again. Before staff confirm a Refund, the screen states that it covers the full amount and that the Visit cannot get another Invoice.
- The backend sends one return address to PayOS for every Payment Link. It is a public page of the staff web app that needs no sign-in, shows no payment data and leads the Customer back to the mobile app. Neither client trusts the result PayOS adds to that address: the state of the Invoice comes from the API.

This ADR describes the payment workflow. Verify endpoint availability and response fields in the [backend contract](0004-rest-api-boundary.md) when implementing it.
