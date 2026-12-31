import { useTranslation } from "react-i18next";
import { useLoad } from "@/hooks/useLoad";
import { useOwnClinicId } from "@/hooks/useStaffMember";
import { loadVeterinarians } from "@/store/clinicSlice";
import { LoadedSelectField } from "./LoadedSelectField";

/** Asks for the Veterinarian of a Visit, as `veterinarianId`. */
export function VeterinarianField() {
  const { t } = useTranslation();
  const [veterinarians, reload] = useLoad(
    loadVeterinarians,
    useOwnClinicId(),
    (state) => state.clinic.veterinarians,
  );
  return (
    <LoadedSelectField
      name="veterinarianId"
      label={t("veterinarian.label")}
      required={t("veterinarian.required")}
      loaded={veterinarians}
      failed={t("veterinarian.failed")}
      none={t("veterinarian.none")}
      onRetry={reload}
      toOption={({ id, username }) => ({ value: id, label: username })}
    />
  );
}
