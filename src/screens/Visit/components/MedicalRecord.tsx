import { Table } from "antd";
import { useTranslation } from "react-i18next";
import type { VisitResponse } from "@/api/generatedTypes";
import { Details } from "@/components/Details";
import { Panel } from "@/components/Panel";

/** What the Veterinarian wrote that the front desk tells the Customer. Shown once there is any. */
export function MedicalRecord({ record }: { record: VisitResponse["medicalRecord"] }) {
  const { t } = useTranslation();
  const { diagnosis, prescription } = record;
  if (!diagnosis && prescription.length === 0) {
    return null;
  }
  return (
    <Panel title={t("visit.medicalRecord")}>
      <div className="grid gap-5">
        <Details rows={[[t("pastVisits.diagnosis"), diagnosis]]} />
        {prescription.length > 0 && (
          <Table
            aria-label={t("visit.prescription")}
            rowKey="id"
            dataSource={prescription}
            pagination={false}
            size="middle"
            scroll={{ x: true }}
            columns={[
              { title: t("visit.medicine"), dataIndex: "medicineName" },
              { title: t("visit.dosage"), dataIndex: "dosage" },
              { title: t("visit.quantity"), dataIndex: "quantity", align: "end" },
            ]}
          />
        )}
      </div>
    </Panel>
  );
}
