import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import type { InvoiceResponse } from "@/api/generatedTypes";
import { Details } from "@/components/Details";
import { InvoiceState } from "@/components/InvoiceState";
import { Panel } from "@/components/Panel";
import { displayMoment } from "@/utils/dates";

/** Whom the Invoice is for, and how it was settled. */
export function InvoiceDetails({ invoice }: { invoice: InvoiceResponse }) {
  const { t } = useTranslation();
  const { customerId, customerName, paymentMethod, paidAt, refund } = invoice;
  return (
    <Panel title={invoice.petName} actions={<InvoiceState state={invoice.state} />}>
      <Details
        rows={[
          [
            t("invoices.customer"),
            <Link to={`/customers/${customerId}`}>{customerName ?? t("customers.noName")}</Link>,
          ],
          [t("invoice.issuedAt"), displayMoment(invoice.issuedAt)],
          [t("invoice.paidAt"), paidAt && displayMoment(paidAt)],
          [t("invoice.paidWith"), paymentMethod && t(`paymentMethod.${paymentMethod}`)],
          [t("invoice.refundedAt"), refund && displayMoment(refund.refundedAt)],
          [t("invoice.refundedWith"), refund && t(`paymentMethod.${refund.method}`)],
          [t("invoice.refundReason"), refund && refund.reason],
        ]}
      />
    </Panel>
  );
}
