import { HttpResponse } from "msw";
import type {
  EditInvoiceRequest,
  InvoiceResponse,
  PayInCashRequest,
  RefundRequest,
  VisitResponse,
} from "@/api/generatedTypes";
import { displayDateOf } from "@/utils/dates";
import { type FakeApi, FRONT_DESK, refuse } from "./fakeApi";
import { clinic, type FakeDb, invoice, medicineLine, serviceLine } from "./sampleData";

/** The Medical Record does not tell what a Medicine costs. */
const MEDICINE_PRICE = 6_000;

/** Invoices of the Clinic, their payment and their Refund. */
export function invoiceHandlers(api: FakeApi) {
  /** Answers a change to an Invoice that is there. */
  const onInvoice = (
    method: "post" | "put",
    path: string,
    answer: (call: { found: InvoiceResponse; body: unknown; db: FakeDb }) => Response,
  ) =>
    api.on(method, `/invoices/:id${path}`, FRONT_DESK, ({ params, body, db }) => {
      const found = db.invoices.find(({ id }) => id === params.id);
      return found ? answer({ found, body, db }) : refuse(404, "invoice-not-found");
    });

  return [
    api.on("get", "/visits/:id/invoice", FRONT_DESK, ({ params, db }) => {
      const found = db.invoices.find(
        ({ visitId, clinicId }) => visitId === params.id && clinicId === clinic.id,
      );
      return found ? HttpResponse.json(found) : refuse(404, "invoice-not-found");
    }),
    api.on("get", `/clinics/${clinic.id}/invoices`, FRONT_DESK, ({ query, db }) => {
      const [year, month, day] = (query.get("date") ?? "").split("-");
      const isOnDay = (moment: string | null | undefined) =>
        Boolean(moment) && displayDateOf(moment ?? "") === `${day}/${month}/${year}`;
      return HttpResponse.json(
        db.invoices
          .filter(({ paidAt, refund }) => isOnDay(paidAt) || isOnDay(refund?.refundedAt))
          .sort((one, other) => (one.paidAt ?? "").localeCompare(other.paidAt ?? "")),
      );
    }),
    onInvoice("put", "", ({ found, body, db }) => {
      const { lines, manualDiscount = null, version } = body as EditInvoiceRequest;
      if (found.state !== "UNPAID") {
        return refuse(409, "invoice-already-paid");
      }
      if (version !== found.version) {
        return refuse(409, "concurrent-modification");
      }
      const edited = found.lines.map((line) => {
        const quantity = lines.find(({ id }) => id === line.id)?.quantity ?? 0;
        return { ...line, quantity, amount: quantity * line.unitPrice };
      });
      const subtotal = edited.reduce((sum, { amount }) => sum + amount, 0);
      const discount = manualDiscount?.amount ?? 0;
      if (discount > subtotal) {
        return refuse(409, "discount-exceeds-subtotal");
      }
      Object.assign(found, {
        lines: edited,
        subtotal,
        manualDiscount,
        total: subtotal - discount,
        version: version + 1,
      });
      db.paymentLinks = without(db.paymentLinks, found.id);
      return HttpResponse.json(found);
    }),
    onInvoice("post", "/cash-payments", ({ found, body, db }) => {
      if (found.state !== "UNPAID") {
        return refuse(409, "invoice-already-paid");
      }
      if ((body as PayInCashRequest).amount !== found.total) {
        return refuse(409, "payment-not-full-amount");
      }
      pay(db, found, "CASH");
      return HttpResponse.json(found);
    }),
    onInvoice("post", "/payment-links", ({ found, db }) => {
      if (found.state !== "UNPAID") {
        return refuse(409, "invoice-already-paid");
      }
      if (found.total === 0) {
        return refuse(409, "invoice-nothing-to-pay");
      }
      db.paymentLinks[found.id] ??= new Date().toISOString();
      return HttpResponse.json({
        amount: found.total,
        qrCode: `qr-of-${found.id}-${found.version}`,
        checkoutUrl: `${window.location.origin}/payment-return`,
      });
    }),
    onInvoice("post", "/refunds", ({ found, body }) => {
      if (found.state !== "PAID") {
        return refuse(
          409,
          found.state === "UNPAID" ? "invoice-not-paid" : "invoice-already-refunded",
        );
      }
      const { reason, method } = body as RefundRequest;
      found.state = "REFUNDED";
      found.refund = { reason, method, refundedAt: new Date().toISOString() };
      found.version += 1;
      return HttpResponse.json(found);
    }),
  ];
}

/** Charges everything that was done at a Visit that was just completed. */
export function issueInvoice(db: FakeDb, id: string, visit: VisitResponse): void {
  db.invoices.push(
    invoice(id, visit, [
      ...db.servicesPerformed
        .filter(({ visitId }) => visitId === visit.id)
        .map((one) => serviceLine(one.id, one.serviceName, one.price, one.priceOverrideReason)),
      ...visit.medicalRecord.prescription.map(({ medicineId, medicineName, quantity }) =>
        medicineLine(`${id}-${medicineId}`, medicineName, MEDICINE_PRICE, quantity),
      ),
    ]),
  );
}

/** Records the payment as the API does, for a transfer once PayOS confirmed it. */
export function pay(
  db: FakeDb,
  paid: InvoiceResponse,
  paymentMethod: "CASH" | "BANK_TRANSFER",
): void {
  paid.state = "PAID";
  paid.paymentMethod = paymentMethod;
  paid.paidAt = new Date().toISOString();
  paid.version += 1;
  db.paymentLinks = without(db.paymentLinks, paid.id);
}

function without(links: Record<string, string>, invoiceId: string): Record<string, string> {
  return Object.fromEntries(Object.entries(links).filter(([id]) => id !== invoiceId));
}
