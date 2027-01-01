import { Alert, Button, Table } from "antd";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import type { ServicePerformedResponse, VisitResponse } from "@/api/generatedTypes";
import { ChangeDialog } from "@/components/ChangeDialog";
import { Loaded } from "@/components/Loaded";
import { Panel } from "@/components/Panel";
import { useLanguage } from "@/hooks/useLanguage";
import { useLoad } from "@/hooks/useLoad";
import { loadServicesPerformed, saveServiceRemoval } from "@/store/visitsSlice";
import { displayVnd } from "@/utils/numbers";
import { AddServiceDialog } from "./AddServiceDialog";

interface Props {
  visit: VisitResponse;
  isChangeable: boolean;
  onOutdated: () => void;
}

/** What the Visit is charged for besides the Medicines. */
export function ServicesPerformed({ visit, isChangeable, onOutdated }: Props) {
  const { t } = useTranslation();
  const language = useLanguage();
  const [isAdding, setAdding] = useState(false);
  const [removing, setRemoving] = useState<ServicePerformedResponse>();
  const [performed, reload] = useLoad(
    loadServicesPerformed,
    visit.id,
    (state) => state.visits.servicesPerformed,
  );
  const closeAdding = () => {
    setAdding(false);
  };
  const closeRemoving = () => {
    setRemoving(undefined);
  };
  return (
    <Panel
      title={t("servicesPerformed.title")}
      actions={
        isChangeable && (
          <Button
            disabled={performed.status !== "done"}
            onClick={() => {
              setAdding(true);
            }}
          >
            {t("servicesPerformed.add")}
          </Button>
        )
      }
    >
      <Loaded
        loaded={performed}
        loading={t("servicesPerformed.loading")}
        failed={t("servicesPerformed.failed")}
        onRetry={reload}
      >
        {(found) =>
          found.length === 0 ? (
            <p>{t("servicesPerformed.none")}</p>
          ) : (
            <Table
              rowKey="id"
              dataSource={found}
              pagination={false}
              size="middle"
              scroll={{ x: true }}
              columns={[
                { title: t("servicesPerformed.name"), dataIndex: "serviceName" },
                {
                  title: t("servicesPerformed.price"),
                  align: "end",
                  render: (_, { price, listPrice, priceOverrideReason }) => (
                    <>
                      {displayVnd(price, language)}
                      {priceOverrideReason !== null && (
                        <p className="text-sm text-muted">
                          {t("servicesPerformed.overridden", {
                            price: displayVnd(listPrice, language),
                            reason: priceOverrideReason,
                          })}
                        </p>
                      )}
                    </>
                  ),
                },
                ...(isChangeable
                  ? [
                      {
                        key: "actions",
                        align: "end" as const,
                        render: (_: unknown, one: ServicePerformedResponse) =>
                          one.addedByHand ? (
                            <Button
                              aria-label={t("servicesPerformed.removeOf", {
                                service: one.serviceName,
                              })}
                              onClick={() => {
                                setRemoving(one);
                              }}
                            >
                              {t("servicesPerformed.remove")}
                            </Button>
                          ) : (
                            <span className="text-sm text-muted">
                              {t("servicesPerformed.ofRecord")}
                            </span>
                          ),
                      },
                    ]
                  : []),
              ]}
            />
          )
        }
      </Loaded>
      {isAdding && performed.status === "done" && (
        <AddServiceDialog
          visit={visit}
          known={performed.data.map(({ id }) => id)}
          onOutdated={onOutdated}
          onDone={() => {
            closeAdding();
            reload();
          }}
          onClose={closeAdding}
        />
      )}
      {removing && (
        <ChangeDialog
          title={t("servicesPerformed.removeOf", { service: removing.serviceName })}
          submitLabel={t("servicesPerformed.remove")}
          isDangerous
          change={saveServiceRemoval}
          toRequest={() => ({ visitId: visit.id, id: removing.id })}
          onOutdated={onOutdated}
          onDone={() => {
            closeRemoving();
            reload();
          }}
          onClose={closeRemoving}
        >
          <Alert
            type="warning"
            showIcon
            title={t("servicesPerformed.removeWarning")}
            className="mb-5!"
          />
        </ChangeDialog>
      )}
    </Panel>
  );
}
