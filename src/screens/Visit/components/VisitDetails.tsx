import { Alert, Button } from "antd";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate } from "react-router";
import type { VisitResponse } from "@/api/generatedTypes";
import { ChangeDialog } from "@/components/ChangeDialog";
import { Details } from "@/components/Details";
import { Panel } from "@/components/Panel";
import { VisitState } from "@/components/VisitState";
import { useLanguage } from "@/hooks/useLanguage";
import { loadServicesPerformed, saveCompletion } from "@/store/visitsSlice";
import { useAppDispatch } from "@/store/store";
import { displayMoment } from "@/utils/dates";
import { displayWeight } from "@/utils/numbers";
import { WeightDialog } from "./WeightDialog";

interface Props {
  visit: VisitResponse;
  isChangeable: boolean;
  /** Whether the person may open the Invoice, which a completed Visit gets. */
  hasInvoice: boolean;
  onOutdated: () => void;
}

/** Who is at the Visit and how far it is. The front desk records the weight and completes the Visit here. */
export function VisitDetails({ visit, isChangeable, hasInvoice, onOutdated }: Props) {
  const { t } = useTranslation();
  const language = useLanguage();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [open, setOpen] = useState<"weight" | "completion">();
  const { id, petId, petName, customerId, customerName, weightKg } = visit;
  const invoicePage = `/pets/${petId}/visits/${id}/invoice`;
  const close = () => {
    setOpen(undefined);
  };
  return (
    <Panel title={petName} actions={<VisitState visit={visit} />}>
      <Details
        rows={[
          [
            t("visits.customer"),
            <Link to={`/customers/${customerId}`}>{customerName ?? t("customers.noName")}</Link>,
          ],
          [t("visits.veterinarian"), visit.veterinarianUsername],
          [t("visit.clinic"), visit.clinicName],
          [t("visits.startedAt"), displayMoment(visit.startedAt)],
          [t("visit.completedAt"), visit.completedAt && displayMoment(visit.completedAt)],
          [
            t("visit.weight"),
            weightKg === null ? t("visit.weightUnknown") : displayWeight(weightKg, language),
          ],
        ]}
      />
      {isChangeable && (
        <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-line pt-4">
          <Button
            onClick={() => {
              setOpen("weight");
            }}
          >
            {t(weightKg === null ? "visit.recordWeight" : "visit.correctWeight")}
          </Button>
          <Button
            type="primary"
            disabled={weightKg === null}
            onClick={() => {
              setOpen("completion");
            }}
          >
            {t("visit.complete")}
          </Button>
          {weightKg === null && (
            <p className="text-sm text-muted">{t("visit.weightBeforeCompletion")}</p>
          )}
        </div>
      )}
      {hasInvoice && (
        <p className="mt-6 border-t border-line pt-4 font-medium">
          <Link to={invoicePage}>{t("invoice.open")}</Link>
        </p>
      )}
      {open === "weight" && (
        <WeightDialog
          visit={visit}
          onOutdated={onOutdated}
          onDone={() => {
            // The weight decides the prices by Weight Tier.
            void dispatch(loadServicesPerformed(id));
            close();
          }}
          onClose={close}
        />
      )}
      {open === "completion" && (
        <ChangeDialog
          title={t("visit.completeOf", { pet: petName })}
          submitLabel={t("visit.complete")}
          change={saveCompletion}
          toRequest={() => id}
          onOutdated={onOutdated}
          onDone={() => void navigate(invoicePage)}
          onClose={close}
        >
          <Alert type="warning" showIcon title={t("visit.completeWarning")} className="mb-5!" />
        </ChangeDialog>
      )}
    </Panel>
  );
}
