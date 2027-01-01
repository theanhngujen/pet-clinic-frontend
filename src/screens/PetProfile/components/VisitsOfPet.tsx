import { Table, Tag } from "antd";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { Loaded } from "@/components/Loaded";
import { Panel } from "@/components/Panel";
import { useLoad } from "@/hooks/useLoad";
import { useIsAtFrontDesk } from "@/hooks/useStaffMember";
import { loadVisitsOfPet } from "@/store/petProfileSlice";
import { displayMoment } from "@/utils/dates";

/** The Visits of the Pet at every Clinic. */
export function VisitsOfPet({ petId }: { petId: string }) {
  const { t } = useTranslation();
  const isAtFrontDesk = useIsAtFrontDesk();
  const [visits, reload] = useLoad(loadVisitsOfPet, petId, (state) => state.petProfile.visits);
  return (
    <Panel title={t("pastVisits.title")}>
      <Loaded
        loaded={visits}
        loading={t("pastVisits.loading")}
        failed={t("pastVisits.failed")}
        onRetry={reload}
      >
        {(found) =>
          found.length === 0 ? (
            <p>{t("pastVisits.none")}</p>
          ) : (
            <Table
              rowKey="id"
              dataSource={found}
              pagination={false}
              size="middle"
              scroll={{ x: true }}
              columns={[
                {
                  title: t("pastVisits.startedAt"),
                  render: (_, { id, startedAt }) =>
                    isAtFrontDesk ? (
                      <Link to={`/pets/${petId}/visits/${id}`}>{displayMoment(startedAt)}</Link>
                    ) : (
                      displayMoment(startedAt)
                    ),
                },
                { title: t("pastVisits.clinic"), dataIndex: "clinicName" },
                { title: t("pastVisits.veterinarian"), dataIndex: "veterinarianUsername" },
                {
                  title: t("pastVisits.diagnosis"),
                  render: (_, { state, medicalRecord }) =>
                    state === "OPEN" ? <Tag>{t("pastVisits.open")}</Tag> : medicalRecord.diagnosis,
                },
              ]}
            />
          )
        }
      </Loaded>
    </Panel>
  );
}
