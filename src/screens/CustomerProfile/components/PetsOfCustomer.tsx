import { Table } from "antd";
import { useTranslation } from "react-i18next";
import type { PetResponse } from "@/api/generatedTypes";
import { Loaded } from "@/components/Loaded";
import { Panel } from "@/components/Panel";
import { useLoad } from "@/hooks/useLoad";
import { loadPetsOfCustomer } from "@/store/customerProfileSlice";

/** The active Pets of a Customer. */
export function PetsOfCustomer({ customerId }: { customerId: string }) {
  const { t } = useTranslation();
  const [pets, reload] = useLoad(
    loadPetsOfCustomer,
    customerId,
    (state) => state.customerProfile.pets,
  );
  return (
    <Panel title={t("pets.title")}>
      <Loaded loaded={pets} loading={t("pets.loading")} failed={t("pets.failed")} onRetry={reload}>
        {(found) => (found.length === 0 ? <p>{t("pets.none")}</p> : <PetTable pets={found} />)}
      </Loaded>
    </Panel>
  );
}

function PetTable({ pets }: { pets: PetResponse[] }) {
  const { t } = useTranslation();
  return (
    <Table
      rowKey="id"
      dataSource={pets}
      pagination={false}
      size="middle"
      scroll={{ x: true }}
      columns={[
        { title: t("pets.name"), dataIndex: "name", className: "font-medium" },
        { title: t("pets.species"), render: (_, { species }) => t(`pets.${species}`) },
        { title: t("pets.breed"), render: (_, { breed }) => breed ?? t("pets.unknown") },
      ]}
    />
  );
}
