import { useTranslation } from "react-i18next";
import type { CheckedInAppointmentResponse, ClinicAppointmentResponse } from "@/api/generatedTypes";
import { ChangeDialog } from "@/components/ChangeDialog";
import { VeterinarianField } from "@/components/VeterinarianField";
import { saveCheckIn } from "@/store/appointmentsSlice";
import { displayTimeOfDay } from "@/utils/dates";

interface Props {
  appointment: ClinicAppointmentResponse;
  onOutdated: () => void;
  onDone: (checkedIn: CheckedInAppointmentResponse) => void;
  onClose: () => void;
}

/** Starts the Visit of a Pet that arrived for its Appointment. */
export function CheckInDialog({ appointment: { id, petName, startsAt }, ...outcome }: Props) {
  const { t } = useTranslation();
  return (
    <ChangeDialog
      title={t("appointments.checkInOf", { pet: petName, time: displayTimeOfDay(startsAt) })}
      submitLabel={t("appointments.checkIn")}
      change={saveCheckIn}
      toRequest={({ veterinarianId }: { veterinarianId: string }) => ({ id, veterinarianId })}
      fieldOf={{ "veterinarian-not-found": "veterinarianId" }}
      {...outcome}
    >
      <VeterinarianField />
    </ChangeDialog>
  );
}
