import { Table } from "antd";
import { useTranslation } from "react-i18next";
import { Loaded } from "@/components/Loaded";
import { Panel } from "@/components/Panel";
import { useLoad } from "@/hooks/useLoad";
import { loadVaccinations } from "@/store/petProfileSlice";
import { displayDate, displayDateOf } from "@/utils/dates";

/** The Vaccination Record of the Pet. */
export function Vaccinations({ petId }: { petId: string }) {
  const { t } = useTranslation();
  const [vaccinations, reload] = useLoad(
    loadVaccinations,
    petId,
    (state) => state.petProfile.vaccinations,
  );
  return (
    <Panel title={t("vaccinations.title")}>
      <Loaded
        loaded={vaccinations}
        loading={t("vaccinations.loading")}
        failed={t("vaccinations.failed")}
        onRetry={reload}
      >
        {(given) =>
          given.length === 0 ? (
            <p>{t("vaccinations.none")}</p>
          ) : (
            <Table
              rowKey="id"
              dataSource={given}
              pagination={false}
              size="middle"
              scroll={{ x: true }}
              columns={[
                { title: t("vaccinations.vaccine"), dataIndex: "vaccineName" },
                {
                  title: t("vaccinations.vaccinatedAt"),
                  render: (_, { vaccinatedAt }) => displayDateOf(vaccinatedAt),
                },
                { title: t("vaccinations.clinic"), dataIndex: "clinicName" },
                {
                  title: t("vaccinations.nextDueDate"),
                  render: (_, { superseded, nextDueDate }) =>
                    superseded ? t("vaccinations.superseded") : displayDate(nextDueDate),
                },
              ]}
            />
          )
        }
      </Loaded>
    </Panel>
  );
}
