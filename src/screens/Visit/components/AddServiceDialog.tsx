import { useTranslation } from "react-i18next";
import type { VisitResponse } from "@/api/generatedTypes";
import { ChangeDialog } from "@/components/ChangeDialog";
import { LoadedSelectField } from "@/components/LoadedSelectField";
import { useLanguage } from "@/hooks/useLanguage";
import { useLoad } from "@/hooks/useLoad";
import { checkService, loadServices, saveService } from "@/store/visitsSlice";
import { displayVnd } from "@/utils/numbers";

interface Props {
  visit: VisitResponse;
  /** The ids of the Services performed on screen, to tell a new one from them. */
  known: string[];
  onOutdated: () => void;
  onDone: () => void;
  onClose: () => void;
}

export function AddServiceDialog({ visit, known, ...outcome }: Props) {
  const { t } = useTranslation();
  const language = useLanguage();
  const [services, reload] = useLoad(loadServices, null, (state) => state.visits.services);
  const describe = (price: number | null) => {
    if (price !== null) {
      return displayVnd(price, language);
    }
    return t(
      visit.weightKg === null ? "servicesPerformed.needsWeight" : "servicesPerformed.byWeight",
    );
  };
  return (
    <ChangeDialog
      title={t("servicesPerformed.add")}
      submitLabel={t("servicesPerformed.save")}
      change={saveService}
      check={checkService}
      toRequest={({ serviceId }: { serviceId: string }) => ({
        visitId: visit.id,
        serviceId,
        known,
      })}
      fieldOf={{
        "anesthesia-consent-missing": "serviceId",
        "service-deactivated": "serviceId",
        "service-not-found": "serviceId",
      }}
      {...outcome}
    >
      <LoadedSelectField
        name="serviceId"
        label={t("servicesPerformed.name")}
        required={t("servicesPerformed.required")}
        loaded={services}
        failed={t("servicesPerformed.offeredFailed")}
        none={t("servicesPerformed.offeredNone")}
        onRetry={reload}
        groupOf={({ serviceCategoryName }) => serviceCategoryName}
        toOption={({ id, name, price }) => ({
          value: id,
          label: `${name} · ${describe(price)}`,
          disabled: price === null && visit.weightKg === null,
        })}
      />
    </ChangeDialog>
  );
}
