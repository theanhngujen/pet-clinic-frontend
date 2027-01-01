import { Tag } from "antd";
import { useTranslation } from "react-i18next";
import type { VisitResponse } from "@/api/generatedTypes";

/** Whether the Visit is open, and whether it is an emergency. */
export function VisitState({ visit }: { visit: Pick<VisitResponse, "state" | "emergency"> }) {
  const { t } = useTranslation();
  return (
    <>
      <Tag color={visit.state === "OPEN" ? "green" : "default"}>{t(`visits.${visit.state}`)}</Tag>
      {visit.emergency && <Tag color="red">{t("visits.emergency")}</Tag>}
    </>
  );
}
