import { Table } from "antd";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import type { InvoiceResponse } from "@/api/generatedTypes";
import { InvoiceState } from "@/components/InvoiceState";
import { useLanguage } from "@/hooks/useLanguage";
import { displayMoment } from "@/utils/dates";
import { displayVnd } from "@/utils/numbers";
import { moneyOn } from "@/utils/revenue";

interface Props {
  date: string;
  invoices: InvoiceResponse[];
}

/** Invoices with what was received and refunded on this day, which can be a later one than that of the payment. */
export function InvoiceTable({ date, invoices }: Props) {
  const { t } = useTranslation();
  const language = useLanguage();
  return (
    <Table
      rowKey="id"
      dataSource={invoices}
      pagination={false}
      size="middle"
      scroll={{ x: true }}
      columns={[
        {
          title: t("invoice.paidAt"),
          render: (_, { paidAt }) => paidAt && displayMoment(paidAt),
        },
        {
          title: t("invoices.pet"),
          render: (_, { petId, petName }) => <Link to={`/pets/${petId}`}>{petName}</Link>,
        },
        {
          title: t("invoices.customer"),
          render: (_, { customerId, customerName }) => (
            <Link to={`/customers/${customerId}`}>{customerName ?? t("customers.noName")}</Link>
          ),
        },
        {
          title: t("paymentMethod.label"),
          render: (_, { paymentMethod }) => paymentMethod && t(`paymentMethod.${paymentMethod}`),
        },
        {
          title: t("invoices.paid"),
          align: "end",
          render: (_, invoice) => displayVnd(moneyOn(date, invoice).received, language),
        },
        {
          title: t("invoices.refunded"),
          align: "end",
          render: (_, invoice) => displayVnd(0 - moneyOn(date, invoice).refunded, language),
        },
        {
          key: "state",
          render: (_, { state }) => <InvoiceState state={state} />,
        },
        {
          key: "actions",
          align: "end",
          render: (_, { petId, petName, visitId }) => (
            <Link
              to={`/pets/${petId}/visits/${visitId}/invoice`}
              aria-label={t("invoices.openOf", { pet: petName })}
              className="font-medium"
            >
              {t("invoices.open")}
            </Link>
          ),
        },
      ]}
    />
  );
}
