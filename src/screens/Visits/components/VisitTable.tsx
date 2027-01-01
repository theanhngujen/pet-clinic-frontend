import { Table } from "antd";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import type { VisitResponse } from "@/api/generatedTypes";
import { VisitState } from "@/components/VisitState";
import { displayMoment } from "@/utils/dates";

/** Visits that lead to their pages. */
export function VisitTable({ visits }: { visits: VisitResponse[] }) {
  const { t } = useTranslation();
  return (
    <Table
      rowKey="id"
      dataSource={visits}
      pagination={false}
      size="middle"
      scroll={{ x: true }}
      columns={[
        { title: t("visits.startedAt"), render: (_, { startedAt }) => displayMoment(startedAt) },
        {
          title: t("visits.pet"),
          render: (_, { petId, petName }) => <Link to={`/pets/${petId}`}>{petName}</Link>,
        },
        {
          title: t("visits.customer"),
          render: (_, { customerId, customerName }) => (
            <Link to={`/customers/${customerId}`}>{customerName ?? t("customers.noName")}</Link>
          ),
        },
        { title: t("visits.veterinarian"), dataIndex: "veterinarianUsername" },
        { title: t("visits.state"), render: (_, visit) => <VisitState visit={visit} /> },
        {
          key: "actions",
          align: "end",
          render: (_, { id, petId, petName }) => (
            <Link
              to={`/pets/${petId}/visits/${id}`}
              aria-label={t("visits.openOf", { pet: petName })}
              className="font-medium"
            >
              {t("visits.open")}
            </Link>
          ),
        },
      ]}
    />
  );
}
