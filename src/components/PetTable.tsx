import { Table, Tag } from "antd";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import type { ReactNode } from "react";
import type { PetResponse } from "@/api/generatedTypes";

interface Props {
  pets: PetResponse[];
  /** What can be done with one of them. */
  actionsOf?: (pet: PetResponse) => ReactNode;
}

/** Pets that lead to their profiles. */
export function PetTable({ pets, actionsOf }: Props) {
  const { t } = useTranslation();
  return (
    <Table
      rowKey="id"
      dataSource={pets}
      pagination={false}
      size="middle"
      scroll={{ x: true }}
      columns={[
        {
          title: t("pets.name"),
          render: (_, { id, name, status }) => (
            <>
              <Link to={`/pets/${id}`} className="font-medium">
                {name}
              </Link>{" "}
              {status !== "ACTIVE" && <Tag className="ml-2!">{t(`petProfile.${status}`)}</Tag>}
            </>
          ),
        },
        { title: t("pets.species"), render: (_, { species }) => t(`pets.${species}`) },
        { title: t("pets.breed"), render: (_, { breed }) => breed ?? t("pets.unknown") },
        ...(actionsOf
          ? [{ key: "actions", render: (_: unknown, pet: PetResponse) => actionsOf(pet) }]
          : []),
      ]}
    />
  );
}
